"use client";

import { useState } from "react";
import {
  Edit3,
  ExternalLink,
  Plus,
  RefreshCw,
  Save,
  Search,
  Trash2,
  Wand2,
  X,
} from "lucide-react";
import type { CmsPageContent } from "@/lib/cms-types";
import { AdminPagination } from "./AdminPagination";
import { SeoOgImageField } from "./SeoOgImageField";
import { swalConfirm, swalInfo } from "@/lib/swal";
import { slugifyText } from "@/lib/slugify";

const CORE_SLUGS = new Set([
  "home",
  "about-us",
  "our-menu",
  "offer",
  "catering",
  "book-a-table",
  "gallery",
  "contact-us",
  "blog",
]);

const PAGES_PER_PAGE = 10;
const SECTIONS_PER_PAGE = 10;
const FAQS_PER_PAGE = 10;

export function PagesEditor({
  pages,
  onPagesChange,
  onNotify,
}: {
  pages: Record<string, CmsPageContent>;
  onPagesChange: (next: Record<string, CmsPageContent>) => void;
  onNotify: (msg: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [listPage, setListPage] = useState(1);

  // When editingSlug is "__NEW__", we are creating a new dynamic SEO page
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [draft, setDraft] = useState<CmsPageContent | null>(null);
  const [autoSlug, setAutoSlug] = useState(true);
  const [subTab, setSubTab] = useState<"hero" | "sections" | "faqs">("hero");
  const [secPage, setSecPage] = useState(1);
  const [faqPage, setFaqPage] = useState(1);
  const [saving, setSaving] = useState(false);

  const pageList = Object.values(pages).filter((p) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      p.heading.toLowerCase().includes(q) ||
      p.route.toLowerCase().includes(q) ||
      p.seoTitle.toLowerCase().includes(q)
    );
  });

  const totalListPages = Math.max(1, Math.ceil(pageList.length / PAGES_PER_PAGE));
  const safeListPage = Math.min(listPage, totalListPages);
  const visiblePages = pageList.slice(
    (safeListPage - 1) * PAGES_PER_PAGE,
    safeListPage * PAGES_PER_PAGE
  );

  function startNewPage() {
    setAutoSlug(true);
    setEditingSlug("__NEW__");
    setDraft({
      slug: "",
      route: "/",
      badge: "Crown Indian Cuisine • Windang",
      heading: "",
      subheading: "",
      seoTitle: "",
      seoDescription: "",
      heroImage: "/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-27-at-9.44.11-AM-2.jpeg",
      isCustom: true,
      sections: [
        {
          id: `sec-${Date.now()}`,
          heading: "Authentic Indian Flavours",
          body: "Describe your dish, local area, or catering offering here.",
        },
      ],
      faqs: [],
    });
    setSubTab("hero");
    setSecPage(1);
    setFaqPage(1);
  }

  function startEdit(p: CmsPageContent) {
    setAutoSlug(false);
    setEditingSlug(p.slug);
    setDraft(JSON.parse(JSON.stringify(p)) as CmsPageContent);
    setSubTab("hero");
    setSecPage(1);
    setFaqPage(1);
  }

  async function handleSave() {
    if (!draft) return;
    if (!draft.heading.trim()) {
      onNotify("Page H1 Heading is required.");
      return;
    }

    setSaving(true);
    try {
      const isNew = editingSlug === "__NEW__";
      if (isNew) {
        const res = await fetch("/api/admin/pages/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          page?: CmsPageContent;
          pages?: Record<string, CmsPageContent>;
          error?: string;
        };
        if (!res.ok || !data.pages) {
          onNotify(data.error || "Failed to create SEO page.");
          return;
        }
        onPagesChange(data.pages);
        setEditingSlug(null);
        setDraft(null);
        onNotify(`Created SEO page ${data.page?.route || ""}!`);
      } else {
        const res = await fetch("/api/admin/pages/", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ originalSlug: editingSlug, page: draft }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          page?: CmsPageContent;
          pages?: Record<string, CmsPageContent>;
          error?: string;
        };
        if (!res.ok || !data.pages) {
          onNotify(data.error || "Failed to save page changes.");
          return;
        }
        onPagesChange(data.pages);
        setEditingSlug(null);
        setDraft(null);
        onNotify(`Saved SEO & content for "${data.page?.heading || draft.heading}".`);
      }
    } finally {
      setSaving(false);
    }
  }

  async function refreshPages() {
    const res = await fetch("/api/admin/pages/", { cache: "no-store" });
    if (!res.ok) {
      onNotify("Failed to fetch pages.");
      return;
    }
    const data = (await res.json()) as Record<string, CmsPageContent>;
    onPagesChange(data);
    void swalInfo("Pages Reloaded", `Loaded ${Object.keys(data).length} SEO pages.`);
  }

  async function handleDelete(slug: string, heading: string) {
    if (CORE_SLUGS.has(slug)) {
      onNotify("Core website pages cannot be deleted.");
      return;
    }
    const ok = await swalConfirm(
      "Delete Dynamic SEO Page?",
      `Delete "${heading}" (/${slug}/)? This also updates sitemap.xml and SEO Manager.`,
      "Delete Page"
    );
    if (!ok) return;
    const res = await fetch(`/api/admin/pages/?slug=${encodeURIComponent(slug)}`, {
      method: "DELETE",
    });
    const data = (await res.json()) as {
      ok?: boolean;
      pages?: Record<string, CmsPageContent>;
      error?: string;
    };
    if (!res.ok || !data.pages) {
      onNotify(data.error || "Failed to delete page.");
      return;
    }
    onPagesChange(data.pages);
    if (editingSlug === slug) {
      setEditingSlug(null);
      setDraft(null);
    }
    onNotify(`Deleted SEO page "/${slug}/".`);
  }

  if (draft && editingSlug) {
    const isNew = editingSlug === "__NEW__";
    const isCore = !isNew && CORE_SLUGS.has(editingSlug);
    const sections = draft.sections || [];
    const totalSecPages = Math.max(1, Math.ceil(sections.length / SECTIONS_PER_PAGE));
    const safeSecPage = Math.min(secPage, totalSecPages);
    const visibleSections = sections.slice(
      (safeSecPage - 1) * SECTIONS_PER_PAGE,
      safeSecPage * SECTIONS_PER_PAGE
    );

    const faqs = draft.faqs || [];
    const totalFaqPages = Math.max(1, Math.ceil(faqs.length / FAQS_PER_PAGE));
    const safeFaqPage = Math.min(faqPage, totalFaqPages);
    const visibleFaqs = faqs.slice(
      (safeFaqPage - 1) * FAQS_PER_PAGE,
      safeFaqPage * FAQS_PER_PAGE
    );

    return (
      <div className="space-y-3 rounded-2xl border border-[#ff9c00]/40 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif-heading text-lg text-[#0f1f14] sm:text-xl">
              {isNew ? "Create Dynamic SEO Page" : `Edit Page: ${draft.route}`}
            </h2>
            <p className="text-[11px] text-[#525c55]">
              {isNew
                ? "Publishes immediately at /<slug>/ and updates sitemap.xml & llms.txt."
                : isCore
                ? "Core website route — edit copy, SEO metadata, sections, and FAQs."
                : "Custom dynamic SEO page — editable route, content, and SEO metadata."}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {!isNew && (
              <a
                href={draft.route}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-[#1a2d1f]/20 px-3 py-1.5 text-xs font-semibold text-[#0f1f14] hover:border-[#ff9c00]"
              >
                Live
                <ExternalLink className="h-3 w-3 text-[#ff9c00]" />
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                setEditingSlug(null);
                setDraft(null);
              }}
              className="rounded-lg p-1.5 text-[#525c55] hover:bg-gray-100"
              aria-label="Close page editor"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Sub-section tabs so nothing scrolls */}
        <div className="flex flex-wrap gap-2 border-b border-[#1a2d1f]/10 pb-2.5">
          {[
            { id: "hero" as const, label: "Hero & SEO" },
            { id: "sections" as const, label: `Content Sections (${sections.length})` },
            { id: "faqs" as const, label: `FAQs (${faqs.length})` },
          ].map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setSubTab(st.id)}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
                subTab === st.id ? "bg-[#ff9c00] text-[#0f1f14]" : "bg-[#faf7f0] text-[#0f1f14]"
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        {subTab === "hero" && (
          <div className="space-y-2.5">
            <div className="grid gap-2.5 sm:grid-cols-3">
              <div>
                <label className="text-xs font-semibold text-[#0f1f14]">Main H1 Heading *</label>
                <input
                  type="text"
                  value={draft.heading}
                  onChange={(e) => {
                    const nextHeading = e.target.value;
                    if (autoSlug && !isCore) {
                      const nextSlug = slugifyText(nextHeading);
                      setDraft({
                        ...draft,
                        heading: nextHeading,
                        slug: nextSlug,
                        route: nextSlug ? `/${nextSlug}/` : "/",
                      });
                    } else {
                      setDraft({ ...draft, heading: nextHeading });
                    }
                  }}
                  placeholder="Best Indian Food Shellharbour"
                  className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-[#0f1f14]">URL Slug</label>
                  {!isCore && (
                    <button
                      type="button"
                      onClick={() => {
                        const nextSlug = slugifyText(draft.heading || "");
                        setAutoSlug(true);
                        setDraft({
                          ...draft,
                          slug: nextSlug,
                          route: nextSlug ? `/${nextSlug}/` : "/",
                        });
                      }}
                      title="Auto-generate slug from H1 Heading"
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold transition ${
                        autoSlug
                          ? "bg-[#ff9c00]/20 text-[#b86e00]"
                          : "bg-[#faf7f0] text-[#525c55] hover:bg-[#ff9c00]/20 hover:text-[#b86e00]"
                      }`}
                    >
                      <Wand2 className="h-2.5 w-2.5" />
                      {autoSlug ? "Auto" : "Regenerate"}
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={draft.slug}
                  disabled={isCore}
                  onChange={(e) => {
                    setAutoSlug(false);
                    const val = e.target.value;
                    setDraft({
                      ...draft,
                      slug: val,
                      route: val.trim() ? `/${slugifyText(val)}/` : "/",
                    });
                  }}
                  onBlur={() => {
                    if (!isCore && draft.slug) {
                      const clean = slugifyText(draft.slug);
                      setDraft({
                        ...draft,
                        slug: clean,
                        route: clean ? `/${clean}/` : "/",
                      });
                    }
                  }}
                  placeholder="auto-from-heading"
                  className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-sm disabled:bg-gray-100 disabled:text-gray-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#0f1f14]">Top Badge</label>
                <input
                  type="text"
                  value={draft.badge}
                  onChange={(e) => setDraft({ ...draft, badge: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-[#0f1f14]">Subheading / Intro</label>
                <textarea
                  rows={3}
                  value={draft.subheading}
                  onChange={(e) => setDraft({ ...draft, subheading: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-xs"
                />
              </div>
              <SeoOgImageField
                value={draft.heroImage || ""}
                onChange={(url) => setDraft({ ...draft, heroImage: url })}
                onNotify={onNotify}
                label="Hero Banner Image (Local Upload & Library)"
                folder="admin"
              />
            </div>

            <div className="space-y-2 rounded-xl border border-[#ff9c00]/30 bg-[#faf7f0] p-3">
              <p className="text-[11px] font-semibold tracking-wider text-[#b86e00] uppercase">
                SEO Metadata ({isNew ? `/${draft.slug || "slug"}/` : draft.route})
              </p>
              <div className="grid gap-3 lg:grid-cols-2">
                <div className="space-y-1.5">
                  <div>
                    <label className="text-xs font-medium text-[#0f1f14]">
                      SEO Title ({draft.seoTitle.length} chars)
                    </label>
                    <input
                      type="text"
                      value={draft.seoTitle}
                      onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })}
                      className="mt-0.5 w-full rounded-xl border border-[#1a2d1f]/15 bg-white px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#0f1f14]">
                      SEO Meta Description ({draft.seoDescription.length} chars)
                    </label>
                    <textarea
                      rows={2}
                      value={draft.seoDescription}
                      onChange={(e) => setDraft({ ...draft, seoDescription: e.target.value })}
                      className="mt-0.5 w-full rounded-xl border border-[#1a2d1f]/15 bg-white px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>

                <SeoOgImageField
                  value={draft.ogImage || ""}
                  onChange={(url) => setDraft({ ...draft, ogImage: url })}
                  onNotify={onNotify}
                  label="SEO OG Image (Local Upload)"
                />
              </div>
            </div>
          </div>
        )}

        {subTab === "sections" && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-heading text-base text-[#0f1f14]">
                Content Sections ({sections.length})
              </h3>
              <button
                type="button"
                onClick={() => {
                  const next = [
                    {
                      id: `sec-${Date.now()}`,
                      heading: "New Section Heading",
                      body: "Section content...",
                    },
                    ...sections,
                  ];
                  setDraft({ ...draft, sections: next });
                  setSecPage(1);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-[#0f1f14] px-3.5 py-1 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Section
              </button>
            </div>

            {visibleSections.length === 0 ? (
              <p className="rounded-xl bg-[#faf7f0] p-6 text-center text-xs text-[#525c55]">
                No content sections yet. Click &ldquo;Add Section&rdquo; to create one.
              </p>
            ) : (
              visibleSections.map((sec) => {
                const realIdx = sections.findIndex((s) => s.id === sec.id);
                return (
                  <div
                    key={sec.id}
                    className="space-y-1.5 rounded-xl border border-[#1a2d1f]/10 bg-[#faf7f0] p-3"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={sec.heading}
                        onChange={(e) => {
                          const next = [...sections];
                          next[realIdx] = { ...sec, heading: e.target.value };
                          setDraft({ ...draft, sections: next });
                        }}
                        className="flex-1 rounded-lg border border-[#1a2d1f]/15 bg-white px-3 py-1 text-xs font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            sections: sections.filter((_, j) => j !== realIdx),
                          })
                        }
                        aria-label="Delete section"
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      value={sec.body}
                      onChange={(e) => {
                        const next = [...sections];
                        next[realIdx] = { ...sec, body: e.target.value };
                        setDraft({ ...draft, sections: next });
                      }}
                      className="w-full rounded-lg border border-[#1a2d1f]/15 bg-white px-3 py-1.5 text-xs leading-relaxed"
                    />
                  </div>
                );
              })
            )}

            <AdminPagination
              totalItems={sections.length}
              pageSize={SECTIONS_PER_PAGE}
              currentPage={safeSecPage}
              onPageChange={setSecPage}
              label="sections"
            />
          </div>
        )}

        {subTab === "faqs" && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="font-serif-heading text-base text-[#0f1f14]">
                  FAQs ({faqs.length})
                </h3>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f1f14]">
                  <input
                    type="checkbox"
                    checked={draft.showFaqs !== false}
                    onChange={(e) => setDraft({ ...draft, showFaqs: e.target.checked })}
                  />
                  Show Section
                </label>
                <input
                  type="text"
                  value={draft.faqTitle || ""}
                  onChange={(e) => setDraft({ ...draft, faqTitle: e.target.value })}
                  placeholder="Section Heading (FAQ)"
                  className="rounded-lg border border-[#1a2d1f]/15 px-2.5 py-1 text-xs"
                />
                <select
                  value={draft.faqVariant || "dark"}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      faqVariant: e.target.value as "dark" | "light",
                    })
                  }
                  aria-label="Page FAQ theme"
                  className="rounded-lg border border-[#1a2d1f]/15 bg-white px-2.5 py-1 text-xs"
                >
                  <option value="dark">Dark</option>
                  <option value="light">Light</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDraft({
                    ...draft,
                    showFaqs: true,
                    faqs: [
                      {
                        question: "New Question?",
                        answer: "Answer here...",
                        active: true,
                      },
                      ...faqs,
                    ],
                  });
                  setFaqPage(1);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-[#0f1f14] px-3.5 py-1 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add FAQ
              </button>
            </div>

            {visibleFaqs.length === 0 ? (
              <p className="rounded-xl bg-[#faf7f0] p-6 text-center text-xs text-[#525c55]">
                No FAQs added to this page yet.
              </p>
            ) : (
              visibleFaqs.map((faq, idx) => {
                const realIdx = (safeFaqPage - 1) * FAQS_PER_PAGE + idx;
                return (
                  <div
                    key={realIdx}
                    className="space-y-1.5 rounded-xl border border-[#1a2d1f]/10 bg-[#faf7f0] p-3"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={faq.question}
                        onChange={(e) => {
                          const next = [...faqs];
                          next[realIdx] = { ...faq, question: e.target.value };
                          setDraft({ ...draft, faqs: next });
                        }}
                        className="flex-1 rounded-lg border border-[#1a2d1f]/15 bg-white px-3 py-1 text-xs font-medium"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            faqs: faqs.filter((_, j) => j !== realIdx),
                          })
                        }
                        aria-label="Delete FAQ"
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) => {
                        const next = [...faqs];
                        next[realIdx] = { ...faq, answer: e.target.value };
                        setDraft({ ...draft, faqs: next });
                      }}
                      className="w-full rounded-lg border border-[#1a2d1f]/15 bg-white px-3 py-1 text-xs"
                    />
                  </div>
                );
              })
            )}

            <AdminPagination
              totalItems={faqs.length}
              pageSize={FAQS_PER_PAGE}
              currentPage={safeFaqPage}
              onPageChange={setFaqPage}
              label="FAQs"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1a2d1f]/10 pt-3">
          {!isNew && !isCore ? (
            <button
              type="button"
              onClick={() => handleDelete(editingSlug, draft.heading)}
              className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Page
            </button>
          ) : (
            <span className="text-[11px] text-[#69727d]">
              {isNew ? "New dynamic page" : "Core route"}
            </span>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setEditingSlug(null);
                setDraft(null);
              }}
              className="rounded-full border border-[#1a2d1f]/20 px-4 py-1.5 text-xs font-semibold"
            >
              Back to Pages
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#ff9c00] px-5 py-1.5 text-xs font-semibold text-[#0f1f14] hover:bg-[#e08900] disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : isNew ? "Create SEO Page" : "Save Page"}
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
            Dynamic Page SEO ({Object.keys(pages).length})
          </h2>
          <p className="text-xs text-[#525c55]">
            Create, edit, or delete dynamic SEO pages. Changes reflect live on routes and sitemap.xml.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={refreshPages}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#1a2d1f]/20 bg-white px-4 py-2 text-xs font-semibold text-[#0f1f14] hover:border-[#ff9c00]"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[#ff9c00]" />
            Refresh
          </button>
          <button
            type="button"
            onClick={startNewPage}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#ff9c00] px-5 py-2 text-xs font-semibold text-[#0f1f14] shadow-sm hover:bg-[#e08900]"
          >
            <Plus className="h-3.5 w-3.5" />
            New SEO Page
          </button>
        </div>
      </div>

      {/* Filter Pages */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#69727d]" />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setListPage(1);
          }}
          placeholder="Search pages by heading, URL route, or SEO title..."
          className="w-full rounded-full border border-[#1a2d1f]/15 bg-white py-2 pl-10 pr-4 text-sm"
        />
      </div>

      <div className="divide-y divide-[#1a2d1f]/10 rounded-2xl border border-[#1a2d1f]/10 bg-white shadow-sm">
        {visiblePages.map((p) => {
          const isCore = CORE_SLUGS.has(p.slug);
          return (
            <div
              key={p.slug}
              className="flex flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate text-sm font-semibold text-[#0f1f14]">
                    {p.heading}
                  </span>
                  <span className="rounded-full bg-[#faf7f0] px-2 py-0.5 text-[10px] font-semibold text-[#b86e00]">
                    {p.route}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      isCore ? "bg-gray-100 text-gray-600" : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {isCore ? "Core" : "Custom SEO"}
                  </span>
                </div>
                <p className="truncate text-[11px] text-[#69727d]">
                  SEO: {p.seoTitle || "—"}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <a
                  href={p.route}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[#1a2d1f]/15 px-2.5 py-1 text-xs font-semibold text-[#0f1f14] hover:border-[#ff9c00]"
                  aria-label={`Open ${p.route}`}
                >
                  <ExternalLink className="h-3 w-3 text-[#ff9c00]" />
                </a>
                <button
                  type="button"
                  onClick={() => startEdit(p)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#1a2d1f]/15 px-3 py-1 text-xs font-semibold text-[#0f1f14] hover:border-[#ff9c00]"
                >
                  <Edit3 className="h-3 w-3" />
                  Edit
                </button>
                {!isCore && (
                  <button
                    type="button"
                    onClick={() => handleDelete(p.slug, p.heading)}
                    className="inline-flex items-center gap-1 rounded-full border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                    aria-label={`Delete ${p.heading}`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <AdminPagination
        totalItems={pageList.length}
        pageSize={PAGES_PER_PAGE}
        currentPage={safeListPage}
        onPageChange={setListPage}
        label="pages"
      />
    </div>
  );
}
