import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  deleteCmsSeoRecord,
  getCmsPages,
  getCmsPosts,
  getCmsSeoMap,
  normalizeCmsRoute,
  saveCmsPages,
  saveCmsPosts,
  saveCmsSeoMap,
} from "@/lib/cms-store";
import type { CmsSeoRecord } from "@/lib/cms-types";
import { getSiteUrl } from "@/lib/site-data";

function revalidateAllSeo(routes: string[]) {
  revalidatePath("/", "layout");
  for (const r of routes) {
    if (r) revalidatePath(r);
  }
  revalidatePath("/sitemap_index.xml");
  revalidatePath("/post-sitemap.xml");
  revalidatePath("/page-sitemap.xml");
  revalidatePath("/category-sitemap.xml");
  revalidatePath("/tag-sitemap.xml");
  revalidatePath("/sitemap.xml");
  revalidatePath("/robots.txt");
  revalidatePath("/llms.txt");
  revalidatePath("/llms.text");
}

async function syncLinkedContentSeo(record: CmsSeoRecord) {
  const pages = await getCmsPages();
  const matchedPageKey = Object.keys(pages).find(
    (k) => normalizeCmsRoute(pages[k].route) === record.route
  );
  if (matchedPageKey) {
    pages[matchedPageKey] = {
      ...pages[matchedPageKey],
      seoTitle: record.title,
      seoDescription: record.description,
    };
    await saveCmsPages(pages);
  }

  const posts = await getCmsPosts(true);
  const matchedPostIdx = posts.findIndex(
    (p) => normalizeCmsRoute(`/${p.slug}/`) === record.route
  );
  if (matchedPostIdx !== -1) {
    posts[matchedPostIdx] = {
      ...posts[matchedPostIdx],
      seoTitle: record.title,
      description: record.description,
      ...(record.ogImage ? { featuredImage: record.ogImage } : {}),
    };
    await saveCmsPosts(posts);
  }
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const map = await getCmsSeoMap();
  const records = Object.values(map).sort((a, b) => a.route.localeCompare(b.route));
  return NextResponse.json({ records });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as Partial<CmsSeoRecord>;
  if (!body.route?.trim() || !body.title?.trim()) {
    return NextResponse.json(
      { error: "Route path and SEO Title are required." },
      { status: 400 }
    );
  }

  const route = normalizeCmsRoute(body.route);
  const map = await getCmsSeoMap();
  if (map[route]) {
    return NextResponse.json(
      { error: `An SEO rule for "${route}" already exists.` },
      { status: 409 }
    );
  }

  const created: CmsSeoRecord = {
    route,
    type: body.type || "custom",
    title: body.title.trim(),
    description: body.description?.trim() || "",
    canonical: body.canonical?.trim() || `${getSiteUrl()}${route}`,
    robots:
      body.robots?.trim() ||
      "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    ogTitle: body.ogTitle?.trim() || body.title.trim(),
    ogDescription: body.ogDescription?.trim() || body.description?.trim() || "",
    ogImage: body.ogImage?.trim() || "",
    ogType: body.ogType || (body.type === "post" ? "article" : "website"),
    schemaJsonLd: body.schemaJsonLd?.trim() || "",
    updatedAt: new Date().toISOString(),
  };

  map[route] = created;
  await saveCmsSeoMap(map);
  await syncLinkedContentSeo(created);
  revalidateAllSeo([created.route]);
  return NextResponse.json({ ok: true, record: created });
}

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as Partial<CmsSeoRecord> & { originalRoute?: string };
  const targetRoute = normalizeCmsRoute(body.originalRoute || body.route || "");
  if (!targetRoute || !body.route?.trim()) {
    return NextResponse.json({ error: "Route is required." }, { status: 400 });
  }

  const map = await getCmsSeoMap();
  const existing = map[targetRoute];
  if (!existing) {
    return NextResponse.json({ error: "SEO record not found." }, { status: 404 });
  }

  const nextRoute = normalizeCmsRoute(body.route);
  if (nextRoute !== targetRoute && map[nextRoute]) {
    return NextResponse.json(
      { error: `Another SEO record already exists for "${nextRoute}".` },
      { status: 409 }
    );
  }

  const updated: CmsSeoRecord = {
    ...existing,
    route: nextRoute,
    type: body.type || existing.type,
    title: body.title?.trim() || existing.title,
    description:
      body.description !== undefined ? body.description.trim() : existing.description,
    canonical: body.canonical?.trim() || `${getSiteUrl()}${nextRoute}`,
    robots: body.robots?.trim() || existing.robots,
    ogTitle:
      body.ogTitle !== undefined
        ? body.ogTitle.trim()
        : body.title?.trim() || existing.ogTitle,
    ogDescription:
      body.ogDescription !== undefined
        ? body.ogDescription.trim()
        : body.description?.trim() || existing.ogDescription,
    ogImage: body.ogImage !== undefined ? body.ogImage.trim() : existing.ogImage,
    ogType: body.ogType || existing.ogType || "website",
    schemaJsonLd:
      body.schemaJsonLd !== undefined ? body.schemaJsonLd.trim() : existing.schemaJsonLd,
    updatedAt: new Date().toISOString(),
  };

  if (nextRoute !== targetRoute) {
    delete map[targetRoute];
  }
  map[nextRoute] = updated;
  await saveCmsSeoMap(map);
  await syncLinkedContentSeo(updated);
  revalidateAllSeo([targetRoute, nextRoute]);
  return NextResponse.json({ ok: true, record: updated });
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const rawRoute = searchParams.get("route")?.trim();
  if (!rawRoute) {
    return NextResponse.json({ error: "Missing route parameter." }, { status: 400 });
  }
  const route = normalizeCmsRoute(rawRoute);
  const map = await getCmsSeoMap();
  if (!map[route]) {
    return NextResponse.json({ error: "SEO record not found." }, { status: 404 });
  }
  await deleteCmsSeoRecord(route);
  revalidateAllSeo([route]);
  return NextResponse.json({ ok: true });
}
