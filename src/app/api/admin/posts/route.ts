import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  RESERVED_ROUTE_SLUGS,
  deleteCmsSeoRecord,
  getCmsPages,
  getCmsPosts,
  saveCmsPosts,
  upsertCmsSeoRecord,
} from "@/lib/cms-store";
import type { CmsPost } from "@/lib/cms-types";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

function revalidatePostPaths(slugs: string[], categories: string[] = []) {
  revalidatePath("/blog/");
  for (const s of slugs) {
    if (s) revalidatePath(`/${s}/`);
  }
  for (const c of categories) {
    if (c) revalidatePath(`/category/${c}/`);
  }
  revalidatePath("/sitemap_index.xml");
  revalidatePath("/post-sitemap.xml");
  revalidatePath("/category-sitemap.xml");
  revalidatePath("/tag-sitemap.xml");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
  revalidatePath("/llms.text");
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ posts: await getCmsPosts(true) });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as Partial<CmsPost>;
  if (!body.title?.trim()) {
    return NextResponse.json({ error: "Post title is required." }, { status: 400 });
  }

  const posts = await getCmsPosts(true);
  const pages = await getCmsPages();
  const baseSlug = slugify(body.slug?.trim() || body.title);
  let slug = baseSlug || `post-${Date.now()}`;

  if (RESERVED_ROUTE_SLUGS.has(slug) || pages[slug]) {
    slug = `${slug}-article`;
  }
  if (posts.some((p) => p.slug === slug) || pages[slug]) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }

  const now = new Date().toISOString();
  const nextId = posts.reduce((max, p) => Math.max(max, p.id), 2000) + 1;
  const categories = body.categories?.length ? body.categories : ["indian-food"];

  const created: CmsPost = {
    id: nextId,
    slug,
    title: body.title.trim(),
    seoTitle: body.seoTitle?.trim() || `${body.title.trim()} - Crown Indian Cuisine Windang`,
    description: body.description?.trim() || "",
    date: body.date || now,
    modified: body.modified || now,
    categories,
    tags: body.tags || [],
    featuredImage: body.featuredImage?.trim() || "",
    featuredImageAlt: body.featuredImageAlt?.trim() || body.title.trim(),
    excerpt: body.excerpt?.trim() || body.description?.trim() || "",
    contentHtml: body.contentHtml || "<p></p>",
    published: body.published ?? true,
  };

  posts.unshift(created);
  await saveCmsPosts(posts);
  await upsertCmsSeoRecord({
    route: `/${created.slug}/`,
    type: "post",
    title: created.seoTitle,
    description: created.description || created.excerpt,
    ogImage: created.featuredImage,
    ogType: "article",
  });
  revalidatePostPaths([created.slug], created.categories);
  return NextResponse.json({ ok: true, post: created });
}

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as Partial<CmsPost> & { originalSlug?: string };
  const { originalSlug, ...fields } = body;
  const targetSlug = originalSlug || fields.slug;
  if (!targetSlug) {
    return NextResponse.json({ error: "Post slug is required." }, { status: 400 });
  }

  const posts = await getCmsPosts(true);
  const idx = posts.findIndex((p) => p.slug === targetSlug);
  if (idx === -1) {
    return NextResponse.json({ error: "Post not found." }, { status: 404 });
  }

  const existing = posts[idx];
  const nextSlug = fields.slug?.trim() ? slugify(fields.slug) : existing.slug;
  if (!nextSlug) {
    return NextResponse.json({ error: "Invalid post slug." }, { status: 400 });
  }

  if (nextSlug !== existing.slug) {
    const pages = await getCmsPages();
    if (RESERVED_ROUTE_SLUGS.has(nextSlug) || pages[nextSlug]) {
      return NextResponse.json(
        { error: `The slug "/${nextSlug}/" conflicts with a website page.` },
        { status: 409 }
      );
    }
    if (posts.some((p, i) => i !== idx && p.slug === nextSlug)) {
      return NextResponse.json(
        { error: `Another blog post already uses "/${nextSlug}/".` },
        { status: 409 }
      );
    }
  }

  const updated: CmsPost = {
    ...existing,
    ...fields,
    slug: nextSlug,
    title: fields.title?.trim() || existing.title,
    seoTitle:
      fields.seoTitle !== undefined
        ? fields.seoTitle.trim() || `${fields.title?.trim() || existing.title} - Crown Indian Cuisine Windang`
        : existing.seoTitle,
    description:
      fields.description !== undefined ? fields.description.trim() : existing.description,
    excerpt:
      fields.excerpt !== undefined
        ? fields.excerpt.trim()
        : fields.description?.trim() || existing.excerpt,
    modified:
      fields.modified && fields.modified !== existing.modified
        ? fields.modified
        : new Date().toISOString(),
  };

  posts[idx] = updated;
  await saveCmsPosts(posts);
  if (existing.slug !== updated.slug) {
    await deleteCmsSeoRecord(`/${existing.slug}/`);
  }
  await upsertCmsSeoRecord({
    route: `/${updated.slug}/`,
    type: "post",
    title: updated.seoTitle,
    description: updated.description || updated.excerpt,
    ogImage: updated.featuredImage,
    ogType: "article",
  });
  revalidatePostPaths(
    [existing.slug, updated.slug],
    Array.from(new Set([...existing.categories, ...updated.categories]))
  );
  return NextResponse.json({ ok: true, post: updated });
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug")?.trim();
  if (!slug) {
    return NextResponse.json({ error: "Missing slug" }, { status: 400 });
  }
  const posts = await getCmsPosts(true);
  const target = posts.find((p) => p.slug === slug);
  if (!target) {
    return NextResponse.json({ error: "Post not found." }, { status: 404 });
  }
  const next = posts.filter((p) => p.slug !== slug);
  await saveCmsPosts(next);
  await deleteCmsSeoRecord(`/${slug}/`);
  revalidatePostPaths([slug], target.categories);
  return NextResponse.json({ ok: true });
}
