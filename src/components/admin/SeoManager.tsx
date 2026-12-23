"use client";

import { useState } from "react";
import { Edit3, ExternalLink, Plus, RefreshCw, Save, Search, Trash2, Wand2, X } from "lucide-react";
import type { CmsSeoRecord } from "@/lib/cms-types";
import { AdminPagination } from "./AdminPagination";
import { SeoOgImageField } from "./SeoOgImageField";
import { swalConfirm, swalInfo } from "@/lib/swal";
import { routeFromTitle } from "@/lib/slugify";

const SEO_PER_PAGE = 10;

export function SeoManager({
  records,
  onRecordsChange,
  onNotify,
}: {
  records: CmsSeoRecord[];
  onRecordsChange: (next: CmsSeoRecord[]) => void;
  onNotify: (msg: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | CmsSeoRecord["type"]>("all");
  const [page, setPage] = useState(1);

  const [editing, setEditing] = useState<(Partial<CmsSeoRecord> & { originalRoute?: string }) | null>(
    null
  );
  const [autoRoute, setAutoRoute] = useState(true);
  const [saving, setSaving] = useState(false);

  const filtered = records.filter((r) => {
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      r.route.toLowerCase().includes(q) ||
      r.title.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q);
    const matchType = typeFilter === "all" || r.type === typeFilter;
    return matchQ && matchType;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / SEO_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * SEO_PER_PAGE, safePage * SEO_PER_PAGE);

  function startNew() {
    setAutoRoute(true);
    setEditing({
      route: "/",
      type: "custom",
      title: "",
      description: "",
      canonical: "",
      robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      ogTitle: "",
      ogDescription: "",
      ogImage: "",
      ogType: "website",
      schemaJsonLd: "",
    });
  }

  async function handleSave() {
    if (!editing?.route?.trim() || !editing.title?.trim()) {
      onNotify("Route and SEO Title are required.");
      return;
    }
    setSaving(true);
    try {
      const isNew = !editing.originalRoute;
      const res = await fetch("/api/admin/seo/", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        record?: CmsSeoRecord;
        error?: string;
      };
      if (!res.ok || !data.record) {
        onNotify(data.error || "Failed to save SEO record.");
        return;
      }
      if (isNew) {
        onRecordsChange(
          [...records, data.record].sort((a, b) => a.route.localeCompare(b.route))
        );
      } else {
        onRecordsChange(
          records
            .map((r) => (r.route === editing.originalRoute ? data.record! : r))
            .sort((a, b) => a.route.localeCompare(b.route))
        );
      }
      setEditing(null);
      onNotify(isNew ? `Created SEO rule for ${data.record.route}` : `Updated SEO for ${data.record.route}`);
    } finally {
      setSaving(false);
    }
  }

  async function refreshSeoRecords() {
    const res = await fetch("/api/admin/seo/", { cache: "no-store" });
    if (!res.ok) {
      onNotify("Failed to fetch SEO rules.");
      return;
    }
    const data = (await res.json()) as { records?: CmsSeoRecord[] };
    if (data.records) {
      onRecordsChange(data.records);
      void swalInfo("SEO Rules Reloaded", `Loaded ${data.records.length} route SEO rules.`);
    }
  }

  async function handleDelete(route: string) {
    const ok = await swalConfirm(
      "Delete SEO Rule?",
      `Delete custom SEO override for "${route}"?`,
      "Delete Rule"
    );
    if (!ok) return;
    const res = await fetch(`/api/admin/seo/?route=${encodeURIComponent(route)}`, {
      method: "DELETE",
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      onNotify(data.error || "Failed to delete SEO record.");
      return;
    }
    onRecordsChange(records.filter((r) => r.route !== route));
    if (editing?.originalRoute === route) {
      setEditing(null);
    }
    onNotify(`Deleted SEO rule for "${route}".`);
  }

  if (editing) {
    const isNew = !editing.originalRoute;
    return (
      <div className="space-y-3 rounded-2xl border border-[#ff9c00]/40 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1a2d1f]/10 pb-2.5">
          <div>
            <h3 className="font-serif-heading text-lg text-[#0f1f14]">
              {isNew ? "Create Route SEO Rule" : `Edit SEO: ${editing.originalRoute}`}
            </h3>
            <p className="text-[11px] text-[#525c55]">
              All metadata, local OG image upload, Open Graph, and Schema JSON-LD settings.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {!isNew && (
              <a
                href={editing.route || "/"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-[#1a2d1f]/20 px-3 py-1 text-xs font-semibold text-[#0f1f14] hover:border-[#ff9c00]"
              >
                Open
                <ExternalLink className="h-3 w-3 text-[#ff9c00]" />
              </a>
            )}
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg p-1.5 text-[#525c55] hover:bg-gray-100"
              aria-label="Close SEO editor"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Route & Meta Basics */}
        <div className="grid gap-2.5 sm:grid-cols-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold">Route Path *</label>
              <button
                type="button"
                onClick={() => {
                  const nextRoute = routeFromTitle(editing.title || "");
                  setAutoRoute(true);
                  setEditing({ ...editing, route: nextRoute });
                }}
                title="Auto-generate route slug from SEO Title"
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold transition ${
                  autoRoute
                    ? "bg-[#ff9c00]/20 text-[#b86e00]"
                    : "bg-[#faf7f0] text-[#525c55] hover:bg-[#ff9c00]/20 hover:text-[#b86e00]"
                }`}
              >
                <Wand2 className="h-2.5 w-2.5" />
                {autoRoute ? "Auto" : "Regenerate"}
              </button>
            </div>
            <input
              type="text"
              value={editing.route || ""}
              onChange={(e) => {
                setAutoRoute(false);
                setEditing({ ...editing, route: e.target.value });
              }}
              placeholder="/my-page/"
              className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-xs sm:text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold">Content Type</label>
            <select
              value={editing.type || "custom"}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  type: e.target.value as CmsSeoRecord["type"],
                })
              }
              className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 bg-white px-3 py-1.5 text-xs sm:text-sm"
            >
              <option value="page">page</option>
              <option value="post">post</option>
              <option value="category">category</option>
              <option value="tag">tag</option>
              <option value="custom">custom</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold">Robots Directive</label>
            <select
              value={
                editing.robots?.includes("noindex")
                  ? "noindex, nofollow"
                  : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
              }
              onChange={(e) => setEditing({ ...editing, robots: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 bg-white px-3 py-1.5 text-xs"
            >
              <option value="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
                index, follow (Recommended)
              </option>
              <option value="noindex, nofollow">noindex, nofollow</option>
            </select>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold">
              SEO Title * ({(editing.title || "").length} chars)
            </label>
            <input
              type="text"
              value={editing.title || ""}
              onChange={(e) => {
                const nextTitle = e.target.value;
                setEditing({
                  ...editing,
                  title: nextTitle,
                  ...(autoRoute ? { route: routeFromTitle(nextTitle) } : {}),
                });
              }}
              className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold">Canonical URL</label>
            <input
              type="text"
              value={editing.canonical || ""}
              onChange={(e) => setEditing({ ...editing, canonical: e.target.value })}
              placeholder="https://crownindianwindang.com.au/..."
              className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-xs sm:text-sm"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold">
            Meta Description ({(editing.description || "").length} chars)
          </label>
          <textarea
            rows={2}
            value={editing.description || ""}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-xs"
          />
        </div>

        {/* Always-Visible Local OG Image Upload & Open Graph Section */}
        <div className="grid gap-3 rounded-xl border border-[#ff9c00]/30 bg-[#faf7f0] p-3 lg:grid-cols-2">
          <SeoOgImageField
            value={editing.ogImage || ""}
            onChange={(url) => setEditing({ ...editing, ogImage: url })}
            onNotify={onNotify}
            label="SEO OG Image (Local Upload & Library)"
            folder="seo"
          />
          <div className="space-y-2">
            <div>
              <label className="text-xs font-semibold">OG Title (optional override)</label>
              <input
                type="text"
                value={editing.ogTitle || ""}
                onChange={(e) => setEditing({ ...editing, ogTitle: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 bg-white px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold">OG Description</label>
              <textarea
                rows={2}
                value={editing.ogDescription || ""}
                onChange={(e) => setEditing({ ...editing, ogDescription: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 bg-white px-3 py-1.5 text-xs"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold">
            Custom JSON-LD Schema (optional valid JSON array/object)
          </label>
          <textarea
            rows={2}
            value={editing.schemaJsonLd || ""}
            onChange={(e) => setEditing({ ...editing, schemaJsonLd: e.target.value })}
            placeholder='[{"@context":"https://schema.org","@type":"WebPage"}]'
            className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 font-mono text-[11px]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1a2d1f]/10 pt-2.5">
          {!isNew && editing.originalRoute ? (
            <button
              type="button"
              onClick={() => handleDelete(editing.originalRoute!)}
              className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete SEO Rule
            </button>
          ) : (
            <span className="text-[11px] text-[#69727d]">New route SEO entry</span>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-[#1a2d1f]/20 px-4 py-1.5 text-xs font-semibold"
            >
              Back
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#ff9c00] px-5 py-1.5 text-xs font-semibold text-[#0f1f14] hover:bg-[#e08900] disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : isNew ? "Create SEO Rule" : "Save SEO"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-[200px] flex-1 items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#69727d]" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search routes, SEO titles, or descriptions..."
              className="w-full rounded-full border border-[#1a2d1f]/15 bg-white py-2 pl-10 pr-4 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["all", "page", "post", "category", "tag", "custom"] as const).map((tp) => (
            <button
              key={tp}
              type="button"
              onClick={() => {
                setTypeFilter(tp);
                setPage(1);
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition ${
                typeFilter === tp
                  ? "bg-[#0f1f14] text-white"
                  : "border border-[#1a2d1f]/15 bg-white text-[#0f1f14]"
              }`}
            >
              {tp}
            </button>
          ))}
          <button
            type="button"
            onClick={refreshSeoRecords}
            className="inline-flex items-center gap-1 rounded-full border border-[#1a2d1f]/20 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0f1f14] hover:border-[#ff9c00]"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[#ff9c00]" />
            Refresh
          </button>
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-1 rounded-full bg-[#ff9c00] px-4 py-1.5 text-xs font-semibold text-[#0f1f14] hover:bg-[#e08900]"
          >
            <Plus className="h-3.5 w-3.5" />
            New SEO Rule
          </button>
        </div>
      </div>

      <div className="divide-y divide-[#1a2d1f]/10 rounded-2xl border border-[#1a2d1f]/10 bg-white shadow-sm">
        {visible.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#525c55]">
            No SEO rules match your filter.
          </div>
        ) : (
          visible.map((rec) => (
            <div
              key={rec.route}
              className="flex flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#faf7f0] px-2.5 py-0.5 text-[11px] font-semibold text-[#b86e00]">
                    {rec.route}
                  </span>
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-700 uppercase">
                    {rec.type}
                  </span>
                  {rec.robots?.includes("noindex") && (
                    <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-600">
                      noindex
                    </span>
                  )}
                </div>
                <p className="truncate text-sm font-medium text-[#0f1f14]">{rec.title}</p>
                {rec.description && (
                  <p className="truncate text-[11px] text-[#69727d]">{rec.description}</p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <a
                  href={rec.route}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-full border border-[#1a2d1f]/15 px-2.5 py-1 text-xs hover:border-[#ff9c00]"
                  aria-label={`Open ${rec.route}`}
                >
                  <ExternalLink className="h-3 w-3 text-[#ff9c00]" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setAutoRoute(false);
                    setEditing({ ...rec, originalRoute: rec.route });
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-[#1a2d1f]/15 px-3 py-1 text-xs font-semibold text-[#0f1f14] hover:border-[#ff9c00]"
                >
                  <Edit3 className="h-3 w-3" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(rec.route)}
                  className="inline-flex items-center rounded-full border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                  aria-label={`Delete SEO for ${rec.route}`}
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
        pageSize={SEO_PER_PAGE}
        currentPage={safePage}
        onPageChange={setPage}
        label="SEO routes"
      />
    </div>
  );
}
