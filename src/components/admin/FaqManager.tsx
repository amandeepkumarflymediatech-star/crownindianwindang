"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Plus, Save, Search, Trash2 } from "lucide-react";
import type { CmsPageContent } from "@/lib/cms-types";
import { AdminPagination } from "./AdminPagination";
import { swalConfirm, swalInfo } from "@/lib/swal";

const SECTIONS_PER_PAGE = 10;
const FAQS_PER_PAGE = 10;

export function FaqManager({
  pages,
  onPagesChange,
  onNotify,
}: {
  pages: Record<string, CmsPageContent>;
  onPagesChange: (next: Record<string, CmsPageContent>) => void;
  onNotify: (msg: string) => void;
}) {
  const pageKeys = Object.keys(pages);
  const [selectedSlug, setSelectedSlug] = useState<string>(pageKeys[0] || "home");
  const [secNavPage, setSecNavPage] = useState(1);
  const [query, setQuery] = useState("");
  const [faqPage, setFaqPage] = useState(1);
  const [saving, setSaving] = useState(false);

  const activePage = pages[selectedSlug] || pages[pageKeys[0]];
  const allFaqs = activePage?.faqs || [];

  const totalSecPages = Math.max(1, Math.ceil(pageKeys.length / SECTIONS_PER_PAGE));
  const safeSecPage = Math.min(secNavPage, totalSecPages);
  const visibleSectionKeys = pageKeys.slice(
    (safeSecPage - 1) * SECTIONS_PER_PAGE,
    safeSecPage * SECTIONS_PER_PAGE
  );

  const filteredIndexed = allFaqs
    .map((faq, index) => ({ faq, index }))
    .filter(({ faq }) => {
      const q = query.trim().toLowerCase();
      return (
        !q ||
        faq.question.toLowerCase().includes(q) ||
        faq.answer.toLowerCase().includes(q)
      );
    });

  const totalPages = Math.max(1, Math.ceil(filteredIndexed.length / FAQS_PER_PAGE));
  const safePage = Math.min(faqPage, totalPages);
  const visible = filteredIndexed.slice(
    (safePage - 1) * FAQS_PER_PAGE,
    safePage * FAQS_PER_PAGE
  );

  function updatePageSection(patch: Partial<CmsPageContent>) {
    onPagesChange({
      ...pages,
      [selectedSlug]: {
        ...activePage,
        ...patch,
      },
    });
  }

  function addFaq() {
    updatePageSection({
      showFaqs: true,
      faqs: [
        {
          question: "New Frequently Asked Question?",
          answer: "Write a helpful answer here.",
          active: true,
        },
        ...allFaqs,
      ],
    });
    setQuery("");
    setFaqPage(1);
    void swalInfo("FAQ Item Added", `Added new FAQ to ${activePage.route}. Click Save FAQ Section to publish.`);
  }

  async function deleteFaq(index: number) {
    const ok = await swalConfirm(
      "Delete FAQ?",
      "Remove this question & answer from this page?",
      "Delete FAQ"
    );
    if (!ok) return;
    updatePageSection({ faqs: allFaqs.filter((_, j) => j !== index) });
    void swalInfo("FAQ Removed", "Click Save FAQ Section to apply changes.");
  }

  function moveFaq(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= allFaqs.length) return;
    const next = [...allFaqs];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    updatePageSection({ faqs: next });
  }

  async function saveFaqs() {
    if (!activePage) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/pages/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ originalSlug: selectedSlug, page: activePage }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        pages?: Record<string, CmsPageContent>;
        error?: string;
      };
      if (!res.ok || !data.pages) {
        onNotify(data.error || "Failed to save FAQ section.");
        return;
      }
      onPagesChange(data.pages);
      onNotify(`Saved FAQ section (${allFaqs.length} items) for ${activePage.route}`);
    } finally {
      setSaving(false);
    }
  }

  const totalAllFaqs = Object.values(pages).reduce(
    (sum, p) => sum + (p.faqs?.length || 0),
    0
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-serif-heading text-xl text-[#0f1f14] sm:text-2xl">
            FAQ Sections Manager ({totalAllFaqs} FAQs)
          </h2>
          <p className="text-xs text-[#525c55]">
            Choose any particular page FAQ section below to edit heading, theme, visibility, order, or items.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={activePage?.route || "/"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-[#1a2d1f]/20 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0f1f14] hover:border-[#ff9c00]"
          >
            Preview {activePage?.route}
            <ExternalLink className="h-3 w-3 text-[#ff9c00]" />
          </a>
          <button
            type="button"
            onClick={addFaq}
            className="inline-flex items-center gap-1 rounded-full bg-[#0f1f14] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1e3a27]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add FAQ
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={saveFaqs}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#ff9c00] px-4 py-1.5 text-xs font-semibold text-[#0f1f14] shadow-sm hover:bg-[#e08900] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save FAQ Section"}
          </button>
        </div>
      </div>

      {/* Particular Page FAQ Section Pills (Paginated) */}
      <div className="rounded-2xl border border-[#1a2d1f]/10 bg-white px-3.5 py-2.5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {visibleSectionKeys.map((k) => {
              const p = pages[k];
              const count = p.faqs?.length || 0;
              const isSelected = selectedSlug === k;
              const hidden = p.showFaqs === false;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setSelectedSlug(k);
                    setQuery("");
                    setFaqPage(1);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                    isSelected
                      ? "bg-[#ff9c00] text-[#0f1f14]"
                      : "bg-[#faf7f0] text-[#0f1f14] hover:bg-[#f2ece0]"
                  }`}
                >
                  <span>{p.heading}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      isSelected ? "bg-[#0f1f14] text-white" : "bg-white text-[#525c55]"
                    }`}
                  >
                    {count}
                  </span>
                  {hidden && (
                    <span className="text-[9px] font-bold text-red-600 uppercase">Off</span>
                  )}
                </button>
              );
            })}
          </div>
          {totalSecPages > 1 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safeSecPage <= 1}
                onClick={() => setSecNavPage((p) => Math.max(1, p - 1))}
                className="rounded-full border border-[#1a2d1f]/15 px-2.5 py-1 text-[11px] font-semibold disabled:opacity-40"
              >
                Prev Pages
              </button>
              <span className="px-1 text-[11px] text-[#525c55]">
                {safeSecPage}/{totalSecPages}
              </span>
              <button
                type="button"
                disabled={safeSecPage >= totalSecPages}
                onClick={() => setSecNavPage((p) => Math.min(totalSecPages, p + 1))}
                className="rounded-full border border-[#1a2d1f]/15 px-2.5 py-1 text-[11px] font-semibold disabled:opacity-40"
              >
                Next Pages
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Section Settings & Filter */}
      <div className="grid gap-2 rounded-2xl border border-[#1a2d1f]/10 bg-white p-3 shadow-xs sm:grid-cols-12 sm:items-center">
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0f1f14] sm:col-span-3">
          <input
            type="checkbox"
            checked={activePage?.showFaqs !== false}
            onChange={(e) => updatePageSection({ showFaqs: e.target.checked })}
          />
          Show Section on {activePage?.route}
        </label>
        <div className="sm:col-span-3">
          <input
            type="text"
            value={activePage?.faqTitle || ""}
            onChange={(e) => updatePageSection({ faqTitle: e.target.value })}
            placeholder="Heading (e.g. FAQ)"
            className="w-full rounded-full border border-[#1a2d1f]/15 bg-[#faf7f0] px-3 py-1.5 text-xs"
          />
        </div>
        <div className="sm:col-span-2">
          <select
            value={activePage?.faqVariant || "dark"}
            onChange={(e) =>
              updatePageSection({ faqVariant: e.target.value as "dark" | "light" })
            }
            aria-label="FAQ section theme"
            className="w-full rounded-full border border-[#1a2d1f]/15 bg-[#faf7f0] px-3 py-1.5 text-xs font-semibold"
          >
            <option value="dark">Dark Theme</option>
            <option value="light">Light Theme</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <input
            type="text"
            value={activePage?.faqSubtitle || ""}
            onChange={(e) => updatePageSection({ faqSubtitle: e.target.value })}
            placeholder="Subtitle (optional)"
            className="w-full rounded-full border border-[#1a2d1f]/15 bg-[#faf7f0] px-3 py-1.5 text-xs"
          />
        </div>
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#69727d]" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setFaqPage(1);
            }}
            placeholder="Filter..."
            className="w-full rounded-full border border-[#1a2d1f]/15 bg-white py-1.5 pl-8 pr-3 text-xs"
          />
        </div>
      </div>

      {/* FAQ Items List */}
      <div className="space-y-2 rounded-2xl border border-[#1a2d1f]/10 bg-white p-3.5 shadow-sm">
        {visible.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#525c55]">
            No FAQs in {activePage?.route} yet. Click &ldquo;Add FAQ&rdquo; to publish a dynamic FAQ section on this page.
          </div>
        ) : (
          visible.map(({ faq, index }) => (
            <div
              key={index}
              className="space-y-1.5 rounded-xl border border-[#1a2d1f]/10 bg-[#faf7f0] p-2.5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#b86e00]">
                  #{index + 1}
                </span>
                <input
                  type="text"
                  value={faq.question}
                  onChange={(e) => {
                    const next = [...allFaqs];
                    next[index] = { ...faq, question: e.target.value };
                    updatePageSection({ faqs: next });
                  }}
                  placeholder="Question"
                  className="min-w-[180px] flex-1 rounded-lg border border-[#1a2d1f]/15 bg-white px-3 py-1 text-xs font-semibold text-[#0f1f14]"
                />
                <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0f1f14]">
                  <input
                    type="checkbox"
                    checked={faq.active !== false}
                    onChange={(e) => {
                      const next = [...allFaqs];
                      next[index] = { ...faq, active: e.target.checked };
                      updatePageSection({ faqs: next });
                    }}
                  />
                  Visible
                </label>
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => moveFaq(index, -1)}
                  aria-label="Move FAQ up"
                  className="rounded-lg border border-[#1a2d1f]/15 bg-white p-1 text-[#0f1f14] hover:border-[#ff9c00] disabled:opacity-40"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={index === allFaqs.length - 1}
                  onClick={() => moveFaq(index, 1)}
                  aria-label="Move FAQ down"
                  className="rounded-lg border border-[#1a2d1f]/15 bg-white p-1 text-[#0f1f14] hover:border-[#ff9c00] disabled:opacity-40"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void deleteFaq(index)}
                  aria-label="Delete FAQ"
                  className="rounded-lg p-1 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <textarea
                rows={2}
                value={faq.answer}
                onChange={(e) => {
                  const next = [...allFaqs];
                  next[index] = { ...faq, answer: e.target.value };
                  updatePageSection({ faqs: next });
                }}
                placeholder="Answer"
                className="w-full rounded-lg border border-[#1a2d1f]/15 bg-white px-3 py-1 text-xs text-[#363d39]"
              />
            </div>
          ))
        )}

        <AdminPagination
          totalItems={filteredIndexed.length}
          pageSize={FAQS_PER_PAGE}
          currentPage={safePage}
          onPageChange={setFaqPage}
          label="FAQs"
        />
      </div>
    </div>
  );
}
