"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { CmsMenuCategory } from "@/lib/cms-types";

export function MenuBrowser({ categories }: { categories: CmsMenuCategory[] }) {
  const [query, setQuery] = useState("");
  const [dietFilter, setDietFilter] = useState<string>("ALL");
  const [selectedCat, setSelectedCat] = useState<string>("ALL");

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories
      .filter((cat) => selectedCat === "ALL" || cat.id === selectedCat)
      .map((cat) => ({
        ...cat,
        items: cat.items.filter((item) => {
          const matchesQuery =
            !q ||
            item.name.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            cat.title.toLowerCase().includes(q);
          const matchesDiet = dietFilter === "ALL" || item.dietary.includes(dietFilter);
          return matchesQuery && matchesDiet;
        }),
      }))
      .filter((cat) => cat.items.length > 0);
  }, [categories, query, dietFilter, selectedCat]);

  return (
    <div>
      {/* Compact Search & Filter Bar */}
      <div className="rounded-xl border border-[#1A2D1F]/15 bg-white/95 p-3.5 shadow-xs backdrop-blur">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#69727d]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dishes, curries, naan, biryani..."
              aria-label="Search menu"
              className="w-full rounded-full border border-[#1A2D1F]/20 bg-[#FFFAF3] py-2 pl-10 pr-4 text-xs text-[#1A2D1F] focus:border-[#FF9C00] focus:outline-none sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "ALL", label: "All Dishes" },
              { id: "V", label: "Vegetarian (V)" },
              { id: "GF", label: "Gluten Free (GF)" },
              { id: "N", label: "Contains Nuts (N)" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setDietFilter(f.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  dietFilter === f.id
                    ? "bg-[#1A2D1F] text-white"
                    : "border border-[#1A2D1F]/20 bg-white text-[#1A2D1F] hover:border-[#FF9C00]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCat("ALL")}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
              selectedCat === "ALL"
                ? "bg-[#FF9C00] text-white"
                : "bg-[#1A2D1F]/5 text-[#1A2D1F] hover:bg-[#1A2D1F]/10"
            }`}
          >
            All Categories ({categories.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCat(cat.id)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
                selectedCat === cat.id
                  ? "bg-[#FF9C00] text-white"
                  : "bg-[#1A2D1F]/5 text-[#1A2D1F] hover:bg-[#1A2D1F]/10"
              }`}
            >
              {cat.title}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Sections */}
      {filteredCategories.length === 0 ? (
        <div className="mt-10 rounded-xl border border-[#1A2D1F]/10 bg-white p-10 text-center text-[#54595F]">
          No dishes match your current filter. Try clearing the search or dietary filter.
        </div>
      ) : (
        <div className="mt-10 space-y-12">
          {filteredCategories.map((cat) => {
            const isOdd = cat.items.length % 2 === 1;
            return (
              <section key={cat.id} id={cat.id}>
                <div className="mb-6 text-center">
                  <h3 className="font-display text-xl tracking-wide text-[#1A2D1F] uppercase sm:text-2xl">
                    {cat.title}
                  </h3>
                  {cat.subtitle && (
                    <p className="mx-auto mt-1.5 max-w-2xl text-xs text-[#54595F]">
                      {cat.subtitle}
                    </p>
                  )}
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {cat.items.map((item, idx) => {
                    const centerLast = isOdd && idx === cat.items.length - 1;
                    return (
                      <article
                        key={item.id}
                        className={`flex items-start gap-4 rounded-lg border border-[#1A2D1F]/15 bg-white p-4 shadow-xs transition hover:shadow-md ${
                          centerLast ? "md:col-span-2 md:mx-auto md:w-[calc(50%-0.5rem)]" : ""
                        }`}
                      >
                        {item.image && (
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[#FF9C00]/35 bg-[#1A2D1F]/5 sm:h-16 sm:w-16">
                            <img
                              src={item.image}
                              alt={item.alt || item.name}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <h4 className="font-serif-heading text-base font-semibold text-[#1A2D1F]">
                              {item.name}
                            </h4>
                            <span className="hidden flex-1 border-b border-dotted border-[#1A2D1F]/35 sm:block" />
                            {item.price && (
                              <span className="shrink-0 font-serif-heading text-base font-semibold text-[#1A2D1F]">
                                {item.price}
                              </span>
                            )}
                          </div>

                          {item.dietary.length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-1">
                              {item.dietary.map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded border border-[#1A2D1F]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#1A2D1F]"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}

                          {item.description && (
                            <p className="mt-1 text-xs leading-relaxed text-[#54595F]">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
