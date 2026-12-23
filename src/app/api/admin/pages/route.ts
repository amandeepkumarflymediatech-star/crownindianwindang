import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  CORE_PAGE_SLUGS,
  RESERVED_ROUTE_SLUGS,
  deleteCmsSeoRecord,
  getCmsPages,
  getCmsPosts,
  saveCmsPages,
  upsertCmsSeoRecord,
} from "@/lib/cms-store";
import type { CmsPageContent } from "@/lib/cms-types";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

function revalidateSeoFeeds(routes: string[]) {
  revalidatePath("/", "layout");
  for (const r of routes) {
    if (r) revalidatePath(r);
  }
  revalidatePath("/sitemap_index.xml");
  revalidatePath("/page-sitemap.xml");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
  revalidatePath("/llms.text");
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(await getCmsPages());
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as Partial<CmsPageContent>;
  if (!body.heading?.trim()) {
    return NextResponse.json({ error: "Page heading is required." }, { status: 400 });
  }

  const pages = await getCmsPages();
  const posts = await getCmsPosts(true);
  const rawSlug = body.slug?.trim() || body.heading;
  let slug = slugify(rawSlug);
  if (!slug) {
    slug = `page-${Date.now().toString().slice(-5)}`;
  }

  if (RESERVED_ROUTE_SLUGS.has(slug)) {
    return NextResponse.json(
      { error: `The slug "/${slug}/" is reserved for a core route.` },
      { status: 409 }
    );
  }

  if (pages[slug] || posts.some((p) => p.slug === slug)) {
    return NextResponse.json(
      { error: `A page or blog post with slug "/${slug}/" already exists.` },
      { status: 409 }
    );
  }

  const created: CmsPageContent = {
    slug,
    route: `/${slug}/`,
    badge: body.badge?.trim() || "Crown Indian Cuisine • Windang",
    heading: body.heading.trim(),
    subheading: body.subheading?.trim() || "",
    seoTitle:
      body.seoTitle?.trim() || `${body.heading.trim()} - Crown Indian Cuisine Windang`,
    seoDescription: body.seoDescription?.trim() || body.subheading?.trim() || "",
    ogImage: body.ogImage?.trim() || body.heroImage?.trim() || "",
    heroImage:
      body.heroImage?.trim() ||
      "/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.11-AM-2.jpeg",
    isCustom: true,
    sections:
      body.sections && body.sections.length > 0
        ? body.sections
        : [
            {
              id: `sec-${Date.now()}`,
              heading: body.heading.trim(),
              body: body.subheading?.trim() || "Add your page content here.",
            },
          ],
    faqs: body.faqs || [],
  };

  const nextPages = { ...pages, [slug]: created };
  await saveCmsPages(nextPages);
  await upsertCmsSeoRecord({
    route: created.route,
    type: "page",
    title: created.seoTitle,
    description: created.seoDescription,
    ogImage: created.ogImage || created.heroImage,
    ogType: "website",
  });
  revalidateSeoFeeds([created.route]);
  return NextResponse.json({ ok: true, page: created, pages: nextPages });
}

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as
    | Record<string, CmsPageContent>
    | { originalSlug?: string; page: CmsPageContent };

  const currentPages = await getCmsPages();

  // Single-page update (with optional custom slug rename)
  if ("page" in body && body.page && typeof body.page === "object" && "slug" in body.page) {
    const incoming = body.page as CmsPageContent;
    const origKey = (body.originalSlug as string | undefined) || incoming.slug;
    const existing = currentPages[origKey];
    if (!existing) {
      return NextResponse.json({ error: "Page not found." }, { status: 404 });
    }

    const isCore = CORE_PAGE_SLUGS.has(origKey);
    const nextSlug = isCore ? origKey : slugify(incoming.slug || origKey) || origKey;
    const nextRoute = isCore ? existing.route : `/${nextSlug}/`;

    if (nextSlug !== origKey) {
      if (RESERVED_ROUTE_SLUGS.has(nextSlug)) {
        return NextResponse.json(
          { error: `The slug "/${nextSlug}/" is reserved.` },
          { status: 409 }
        );
      }
      const posts = await getCmsPosts(true);
      if (currentPages[nextSlug] || posts.some((p) => p.slug === nextSlug)) {
        return NextResponse.json(
          { error: `Another page or post already uses "/${nextSlug}/".` },
          { status: 409 }
        );
      }
    }

    const updated: CmsPageContent = {
      ...existing,
      ...incoming,
      slug: nextSlug,
      route: nextRoute,
      isCustom: existing.isCustom ?? !isCore,
    };

    const nextPages = { ...currentPages };
    if (nextSlug !== origKey) {
      delete nextPages[origKey];
      await deleteCmsSeoRecord(existing.route);
    }
    nextPages[nextSlug] = updated;
    await saveCmsPages(nextPages);
    await upsertCmsSeoRecord({
      route: updated.route,
      type: "page",
      title: updated.seoTitle || updated.heading,
      description: updated.seoDescription || updated.subheading,
      ogImage: updated.ogImage || updated.heroImage,
      ogType: "website",
    });
    revalidateSeoFeeds([existing.route, updated.route]);
    return NextResponse.json({ ok: true, page: updated, pages: nextPages });
  }

  // Bulk dictionary update (preserves existing entries cleanly)
  const dict = body as Record<string, CmsPageContent>;
  await saveCmsPages(dict);
  revalidateSeoFeeds(Object.values(dict).map((p) => p.route));
  return NextResponse.json({ ok: true, data: dict, pages: dict });
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug")?.trim();
  if (!slug) {
    return NextResponse.json({ error: "Missing page slug." }, { status: 400 });
  }
  if (CORE_PAGE_SLUGS.has(slug)) {
    return NextResponse.json(
      { error: "Core website pages cannot be deleted." },
      { status: 400 }
    );
  }

  const pages = await getCmsPages();
  const target = pages[slug];
  if (!target) {
    return NextResponse.json({ error: "Page not found." }, { status: 404 });
  }

  const nextPages = { ...pages };
  delete nextPages[slug];
  await saveCmsPages(nextPages);
  await deleteCmsSeoRecord(target.route);
  revalidateSeoFeeds([target.route]);
  return NextResponse.json({ ok: true, pages: nextPages });
}
