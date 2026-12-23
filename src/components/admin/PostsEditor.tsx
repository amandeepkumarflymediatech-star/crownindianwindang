"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Edit3, ExternalLink, Plus, RefreshCw, Save, Search, Trash2, Wand2, X } from "lucide-react";
import type { CmsPost } from "@/lib/cms-types";
import { AdminPagination } from "./AdminPagination";
import { SeoOgImageField } from "./SeoOgImageField";
import { swalConfirm, swalInfo } from "@/lib/swal";
import { slugifyText } from "@/lib/slugify";

const BlogRichEditor = dynamic(
  () => import("./BlogRichEditor").then((m) => m.BlogRichEditor),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[215px] items-center justify-center rounded-xl border border-[#1a2d1f]/15 bg-[#faf7f0] text-xs text-[#525c55]">
        Loading CKEditor...
      </div>
    ),
  }
);

const POSTS_PER_PAGE = 10;

function formatAdminDate(raw?: string): string {
  if (!raw) return "—";
  const d = new Date(raw);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("en-AU", { day: "2-digit", month: "short", year: "numeric" });
}

function toDateInputValue(raw?: string): string {
  if (raw) {
    const d = new Date(raw);
    if (!Number.isNaN(d.getTime())) {
      return d.toISOString().slice(0, 10);
    }
  }
  return new Date().toISOString().slice(0, 10);
}
const KNOWN_CATEGORIES = [
  { slug: "indian-food", label: "Indian Food" },
  { slug: "indian-restaurant", label: "Indian Restaurant" },
  { slug: "catering", label: "Catering" },
  { slug: "uncategorized", label: "Uncategorized" },
];

export function PostsEditor({
  posts,
  onPostsChange,
  onNotify,
}: {
  posts: CmsPost[];
  onPostsChange: (next: CmsPost[]) => void;
  onNotify: (msg: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<(Partial<CmsPost> & { originalSlug?: string }) | null>(
    null
  );
  const [autoSlug, setAutoSlug] = useState(true);
  const [saving, setSaving] = useState(false);

  const filtered = posts.filter((p) => {
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q) ||
      p.seoTitle.toLowerCase().includes(q);
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "published" && p.published) ||
      (statusFilter === "draft" && !p.published);
    return matchesQ && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / POSTS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * POSTS_PER_PAGE, safePage * POSTS_PER_PAGE);

  function startNew() {
    const now = new Date().toISOString();
    setAutoSlug(true);
    setEditing({
      title: "",
      slug: "",
      seoTitle: "",
      description: "",
      excerpt: "",
      date: now,
      modified: now,
      categories: ["indian-food"],
      tags: [],
      featuredImage: "",
      featuredImageAlt: "",
      contentHtml: "<p>Write your article here...</p>",
      published: true,
    });
  }

  function toggleCategory(slug: string) {
    if (!editing) return;
    const current = editing.categories || [];
    const exists = current.includes(slug);
    const next = exists ? current.filter((c) => c !== slug) : [...current, slug];
    setEditing({ ...editing, categories: next });
  }

  async function handleSave() {
    if (!editing?.title?.trim()) {
      onNotify("Post title is required.");
      return;
    }
    setSaving(true);
    try {
      const isNew = !editing.originalSlug;
      const res = await fetch("/api/admin/posts/", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const data = (await res.json()) as { ok?: boolean; post?: CmsPost; error?: string };
      if (!res.ok || !data.post) {
        onNotify(data.error || "Failed to save post.");
        return;
      }
      if (isNew) {
        onPostsChange([data.post, ...posts]);
      } else {
        onPostsChange(
          posts.map((p) => (p.slug === editing.originalSlug ? data.post! : p))
        );
      }
      setEditing(null);
      onNotify(isNew ? "Blog post published!" : "Blog post updated!");
    } finally {
      setSaving(false);
    }
  }

  async function refreshPosts() {
    const res = await fetch("/api/admin/posts/", { cache: "no-store" });
    if (!res.ok) {
      onNotify("Failed to reload blog posts.");
      return;
    }
    const data = (await res.json()) as { posts?: CmsPost[] };
    if (data.posts) {
      onPostsChange(data.posts);
      void swalInfo("Blogs Reloaded", `Loaded ${data.posts.length} articles.`);
    }
  }

  async function handleDelete(slug: string) {
    const ok = await swalConfirm(
      "Delete Blog Post?",
      `Are you sure you want to delete "/${slug}/"? This action cannot be undone.`,
      "Delete Post"
    );
    if (!ok) return;
    const res = await fetch(`/api/admin/posts/?slug=${encodeURIComponent(slug)}`, {
      method: "DELETE",
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (res.ok) {
      onPostsChange(posts.filter((p) => p.slug !== slug));
      if (editing?.originalSlug === slug) {
        setEditing(null);
      }
      onNotify("Blog post deleted.");
    } else {
      onNotify(data.error || "Failed to delete blog post.");
    }
  }

  if (editing) {
    const isNew = !editing.originalSlug;
    const dateInputValue = toDateInputValue(editing.date);
    const modifiedInputValue = toDateInputValue(editing.modified || editing.date);

    return (
      <div className="space-y-4 rounded-2xl border border-[#ff9c00]/40 bg-white p-4 shadow-sm sm:p-5">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1a2d1f]/10 pb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-serif-heading text-lg text-[#0f1f14] sm:text-xl">
                {isNew ? "Create New Blog Post" : "Edit Blog Post"}
              </h2>
              {!isNew && editing.id && (
                <span className="rounded-full bg-[#faf7f0] px-2.5 py-0.5 text-[10px] font-semibold text-[#b86e00]">
                  ID #{editing.id}
                </span>
              )}
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                  editing.published
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {editing.published ? "Published" : "Draft"}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#525c55]">
              {!isNew && (
                <>
                  Route: <span className="font-medium">/{editing.slug}/</span> •{" "}
                </>
              )}
              Published: <span className="font-medium">{formatAdminDate(editing.date)}</span> •{" "}
              Updated: <span className="font-medium">{formatAdminDate(editing.modified || editing.date)}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isNew && editing.published && (
              <a
                href={`/${editing.slug}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-[#1a2d1f]/20 px-3 py-1.5 text-xs font-semibold text-[#0f1f14] hover:border-[#ff9c00]"
              >
                View Live
                <ExternalLink className="h-3 w-3 text-[#ff9c00]" />
              </a>
            )}
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-[#1a2d1f]/20 px-3.5 py-1.5 text-xs font-semibold text-[#0f1f14]"
            >
              Back
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#ff9c00] px-4 py-1.5 text-xs font-semibold text-[#0f1f14] hover:bg-[#e08900] disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : isNew ? "Publish Post" : "Save Changes"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg p-1.5 text-[#525c55] hover:bg-gray-100"
              aria-label="Close post editor"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Core Article Fields (All Visible Together) */}
        <div className="grid gap-3 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label className="text-xs font-semibold text-[#0f1f14]">Article Title *</label>
            <input
              type="text"
              value={editing.title || ""}
              onChange={(e) => {
                const nextTitle = e.target.value;
                setEditing({
                  ...editing,
                  title: nextTitle,
                  ...(autoSlug ? { slug: slugifyText(nextTitle) } : {}),
                });
              }}
              placeholder="Enter article title..."
              className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-4">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-[#0f1f14]">URL Slug</label>
              <button
                type="button"
                onClick={() => {
                  const generated = slugifyText(editing.title || "");
                  setAutoSlug(true);
                  setEditing({ ...editing, slug: generated });
                }}
                title="Auto-generate slug from Article Title"
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold transition ${
                  autoSlug
                    ? "bg-[#ff9c00]/20 text-[#b86e00]"
                    : "bg-[#faf7f0] text-[#525c55] hover:bg-[#ff9c00]/20 hover:text-[#b86e00]"
                }`}
              >
                <Wand2 className="h-2.5 w-2.5" />
                {autoSlug ? "Auto" : "Regenerate"}
              </button>
            </div>
            <input
              type="text"
              value={editing.slug || ""}
              onChange={(e) => {
                setAutoSlug(false);
                setEditing({ ...editing, slug: e.target.value });
              }}
              onBlur={() => {
                if (editing.slug) {
                  setEditing({ ...editing, slug: slugifyText(editing.slug) });
                }
              }}
              placeholder="auto-generated-from-title"
              className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-[#0f1f14]">Published Date</label>
            <input
              type="date"
              value={dateInputValue}
              onChange={(e) => {
                if (e.target.value) {
                  setEditing({
                    ...editing,
                    date: new Date(`${e.target.value}T09:00:00Z`).toISOString(),
                  });
                }
              }}
              className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-2.5 py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-[#0f1f14]">Updated Date</label>
            <input
              type="date"
              value={modifiedInputValue}
              onChange={(e) => {
                if (e.target.value) {
                  setEditing({
                    ...editing,
                    modified: new Date(`${e.target.value}T09:00:00Z`).toISOString(),
                  });
                }
              }}
              className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-2.5 py-2 text-xs"
            />
          </div>
        </div>

        {/* Featured Image Local Upload Section + Alt + Excerpt */}
        <div className="grid gap-3 rounded-xl border border-[#1a2d1f]/10 bg-[#faf7f0] p-3.5 lg:grid-cols-2">
          <SeoOgImageField
            value={editing.featuredImage || ""}
            onChange={(url) => setEditing({ ...editing, featuredImage: url })}
            onNotify={onNotify}
            label="Featured / OG Image (Local Upload & Library)"
            folder="admin"
          />

          <div className="space-y-2">
            <div>
              <label className="text-xs font-semibold text-[#0f1f14]">Featured Image Alt Text</label>
              <input
                type="text"
                value={editing.featuredImageAlt || ""}
                onChange={(e) => setEditing({ ...editing, featuredImageAlt: e.target.value })}
                placeholder="Describe featured image for accessibility & SEO..."
                className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 bg-white px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0f1f14]">Excerpt Summary</label>
              <textarea
                rows={2}
                value={editing.excerpt || ""}
                onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                placeholder="Short summary shown on the /blog/ listing cards..."
                className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 bg-white px-3 py-1.5 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Article Content (CKEditor 5) */}
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#0f1f14]">
            Article Content (CKEditor / HTML Source)
          </label>
          <BlogRichEditor
            key={editing.originalSlug || "__NEW_POST__"}
            value={editing.contentHtml || ""}
            onChange={(html) =>
              setEditing((prev) => (prev ? { ...prev, contentHtml: html } : prev))
            }
          />
        </div>

        {/* SEO Metadata & Categories / Tags */}
        <div className="space-y-3 rounded-xl border border-[#ff9c00]/30 bg-[#faf7f0] p-3.5">
          <p className="text-[11px] font-semibold tracking-wider text-[#b86e00] uppercase">
            SEO Metadata, Categories &amp; Tags
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[#0f1f14]">
                SEO Title ({(editing.seoTitle || "").length} chars)
              </label>
              <input
                type="text"
                value={editing.seoTitle || ""}
                onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })}
                placeholder="Defaults to post title + brand name"
                className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 bg-white px-3 py-1.5 text-xs sm:text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0f1f14]">
                Meta Description ({(editing.description || "").length} chars)
              </label>
              <input
                type="text"
                value={editing.description || ""}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                placeholder="Search snippet description..."
                className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 bg-white px-3 py-1.5 text-xs sm:text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-[#0f1f14]">Categories</label>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {KNOWN_CATEGORIES.map((cat) => {
                  const selected = (editing.categories || []).includes(cat.slug);
                  return (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => toggleCategory(cat.slug)}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                        selected
                          ? "bg-[#0f1f14] text-white"
                          : "border border-[#1a2d1f]/15 bg-white text-[#0f1f14]"
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
              <input
                type="text"
                value={(editing.categories || []).join(", ")}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    categories: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="indian-food, catering"
                className="mt-1.5 w-full rounded-xl border border-[#1a2d1f]/15 bg-white px-3 py-1 text-xs"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#0f1f14]">
                Tags (comma-separated slugs)
              </label>
              <input
                type="text"
                value={(editing.tags || []).join(", ")}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    tags: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="best-indian-restaurant, indian-food"
                className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 bg-white px-3 py-1.5 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1a2d1f]/10 pt-3">
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0f1f14]">
              <input
                type="checkbox"
                checked={editing.published ?? true}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
              />
              Published Live
            </label>
            {!isNew && editing.originalSlug && (
              <button
                type="button"
                onClick={() => handleDelete(editing.originalSlug!)}
                className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Post
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-[#1a2d1f]/20 px-4 py-1.5 text-xs font-semibold"
            >
              Back to Posts
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#ff9c00] px-5 py-1.5 text-xs font-semibold text-[#0f1f14] hover:bg-[#e08900] disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : isNew ? "Publish Post" : "Save Post"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-heading text-xl text-[#0f1f14] sm:text-2xl">
            Blogs &amp; Articles ({posts.length})
          </h2>
          <p className="text-xs text-[#525c55]">
            Create, edit, or unpublish articles. Posts appear immediately at /&lt;slug&gt;/ and in sitemap.xml.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={refreshPosts}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#1a2d1f]/20 bg-white px-4 py-2 text-xs font-semibold text-[#0f1f14] hover:border-[#ff9c00]"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[#ff9c00]" />
            Refresh
          </button>
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#ff9c00] px-5 py-2 text-xs font-semibold text-[#0f1f14] shadow-sm hover:bg-[#e08900]"
          >
            <Plus className="h-3.5 w-3.5" />
            New Blog Post
          </button>
        </div>
      </div>

      {/* Search + Status Filter */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#69727d]" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Filter posts by title, slug, or SEO title..."
            className="w-full rounded-full border border-[#1a2d1f]/15 bg-white py-2 pl-10 pr-4 text-sm"
          />
        </div>
        <div className="flex gap-1.5">
          {(["all", "published", "draft"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === st
                  ? "bg-[#0f1f14] text-white"
                  : "border border-[#1a2d1f]/15 bg-white text-[#0f1f14]"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-[#1a2d1f]/10 rounded-2xl border border-[#1a2d1f]/10 bg-white shadow-sm">
        {visible.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#525c55]">
            No blog posts match your filter.
          </div>
        ) : (
          visible.map((post) => (
            <div
              key={post.slug}
              className="flex flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-3">
                {post.featuredImage && (
                  <img
                    src={post.featuredImage}
                    alt={post.title}
                    className="h-9 w-12 shrink-0 rounded-lg object-cover"
                  />
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#0f1f14]">{post.title}</p>
                  <p className="truncate text-[11px] text-[#69727d]">
                    /{post.slug}/ • {post.published ? "Published" : "Draft"}
                    {" • "}Published: {formatAdminDate(post.date)}
                    {" • "}Updated: {formatAdminDate(post.modified || post.date)}
                    {post.categories?.length ? ` • ${post.categories.join(", ")}` : ""}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {post.published && (
                  <a
                    href={`/${post.slug}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-[#1a2d1f]/15 px-2.5 py-1 text-xs font-semibold text-[#0f1f14] hover:border-[#ff9c00]"
                    aria-label={`View ${post.title}`}
                  >
                    <ExternalLink className="h-3 w-3 text-[#ff9c00]" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setAutoSlug(false);
                    setEditing({ ...post, originalSlug: post.slug });
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-[#1a2d1f]/15 px-3 py-1 text-xs font-semibold text-[#0f1f14] hover:border-[#ff9c00]"
                >
                  <Edit3 className="h-3 w-3" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(post.slug)}
                  className="inline-flex items-center gap-1 rounded-full border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                  aria-label={`Delete ${post.title}`}
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <AdminPagination
        totalItems={filtered.length}
        pageSize={POSTS_PER_PAGE}
        currentPage={safePage}
        onPageChange={setPage}
        label="posts"
      />
    </div>
  );
}
