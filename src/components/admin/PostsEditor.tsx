"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Edit3, ExternalLink, Plus, Save, Search, Trash2, Upload, X } from "lucide-react";
import type { CmsPost } from "@/lib/cms-types";
import { AdminPagination } from "./AdminPagination";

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

const POSTS_PER_PAGE = 6;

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
  const [editTab, setEditTab] = useState<"content" | "seo">("content");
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
    setEditTab("content");
    setEditing({
      title: "",
      slug: "",
      seoTitle: "",
      description: "",
      excerpt: "",
      categories: ["indian-food"],
      tags: [],
      featuredImage: "",
      featuredImageAlt: "",
      contentHtml: "<p>Write your article here...</p>",
      published: true,
    });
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

  async function handleDelete(slug: string) {
    if (!window.confirm("Delete this blog post?")) return;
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

  async function uploadImage(file: File) {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload/", { method: "POST", body: fd });
    const data = (await res.json()) as { url?: string };
    if (data.url && editing) {
      setEditing({ ...editing, featuredImage: data.url });
      onNotify("Featured image uploaded.");
    }
  }

  if (editing) {
    const isNew = !editing.originalSlug;
    return (
      <div className="space-y-3 rounded-2xl border border-[#ff9c00]/40 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif-heading text-lg text-[#0f1f14] sm:text-xl">
              {isNew ? "Create New Blog Post" : "Edit Blog Post"}
            </h2>
            {!isNew && (
              <p className="text-[11px] text-[#525c55]">Route: /{editing.slug}/</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {!isNew && editing.published && (
              <a
                href={`/${editing.slug}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-[#1a2d1f]/20 px-3 py-1 text-xs font-semibold text-[#0f1f14] hover:border-[#ff9c00]"
              >
                Live
                <ExternalLink className="h-3 w-3 text-[#ff9c00]" />
              </a>
            )}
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

        {/* Sub-tabs so form never overflows vertically */}
        <div className="flex flex-wrap gap-2 border-b border-[#1a2d1f]/10 pb-2">
          <button
            type="button"
            onClick={() => setEditTab("content")}
            className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
              editTab === "content" ? "bg-[#ff9c00] text-[#0f1f14]" : "bg-[#faf7f0] text-[#0f1f14]"
            }`}
          >
            Article Content
          </button>
          <button
            type="button"
            onClick={() => setEditTab("seo")}
            className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
              editTab === "seo" ? "bg-[#ff9c00] text-[#0f1f14]" : "bg-[#faf7f0] text-[#0f1f14]"
            }`}
          >
            SEO &amp; Categories
          </button>
        </div>

        {editTab === "content" && (
          <div className="space-y-2.5">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-[#0f1f14]">Title *</label>
                <input
                  type="text"
                  value={editing.title || ""}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#0f1f14]">URL Slug</label>
                <input
                  type="text"
                  value={editing.slug || ""}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  placeholder="auto-generated-from-title"
                  className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#0f1f14]">Featured Image</label>
              <div className="mt-1 flex gap-2">
                <input
                  type="text"
                  value={editing.featuredImage || ""}
                  onChange={(e) => setEditing({ ...editing, featuredImage: e.target.value })}
                  placeholder="/wp-content/uploads/..."
                  className="flex-1 rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-xs sm:text-sm"
                />
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#1a2d1f]/20 px-3 py-1.5 text-xs font-medium hover:border-[#ff9c00]">
                  <Upload className="h-3.5 w-3.5 text-[#ff9c00]" />
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void uploadImage(f);
                    }}
                  />
                </label>
              </div>
            </div>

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
          </div>
        )}

        {editTab === "seo" && (
          <div className="space-y-2.5">
            <div>
              <label className="text-xs font-semibold text-[#0f1f14]">
                SEO Title ({(editing.seoTitle || "").length} chars)
              </label>
              <input
                type="text"
                value={editing.seoTitle || ""}
                onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })}
                placeholder="Defaults to post title + brand name"
                className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0f1f14]">
                Meta Description ({(editing.description || "").length} chars)
              </label>
              <textarea
                rows={2}
                value={editing.description || ""}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#0f1f14]">Excerpt Summary</label>
              <textarea
                rows={2}
                value={editing.excerpt || ""}
                onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-xs"
              />
            </div>
            <div className="grid gap-2.5 sm:grid-cols-3">
              <div>
                <label className="text-xs font-semibold text-[#0f1f14]">
                  Categories (comma-separated slugs)
                </label>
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
                  placeholder="indian-food"
                  className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-xs"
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
                  className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#0f1f14]">Featured Image Alt</label>
                <input
                  type="text"
                  value={editing.featuredImageAlt || ""}
                  onChange={(e) => setEditing({ ...editing, featuredImageAlt: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-xs"
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1a2d1f]/10 pt-2.5">
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0f1f14]">
              <input
                type="checkbox"
                checked={editing.published ?? true}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
              />
              Published
            </label>
            {!isNew && editing.originalSlug && (
              <button
                type="button"
                onClick={() => handleDelete(editing.originalSlug!)}
                className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3 w-3" />
                Delete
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
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#ff9c00] px-5 py-2 text-xs font-semibold text-[#0f1f14] shadow-sm hover:bg-[#e08900]"
        >
          <Plus className="h-3.5 w-3.5" />
          New Blog Post
        </button>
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
                    setEditTab("content");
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
