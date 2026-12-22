"use client";

import { useState } from "react";
import Link from "next/link";
import type { CmsMenuCategory } from "@/lib/cms-types";

export function OccasionMenuTabs({
  categories,
  orderOnlineUrl,
}: {
  categories: CmsMenuCategory[];
  orderOnlineUrl: string;
}) {
  const tabs = categories.slice(0, 4);
  const [activeTab, setActiveTab] = useState(tabs[0]?.id || "");
  const currentTab = tabs.find((t) => t.id === activeTab) || tabs[0];

  if (!currentTab) return null;

  return (
    <div>
      {/* Pill Tabs matching screenshot */}
      <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
        {tabs.map((tab) => {
          const active = tab.id === currentTab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-5 py-2 text-xs font-medium transition sm:text-sm ${
                active
                  ? "bg-[#FF9C00] text-white shadow-sm"
                  : "border border-[#1A2D1F]/25 bg-white text-[#1A2D1F] hover:border-[#FF9C00]"
              }`}
            >
              {tab.title}
            </button>
          );
        })}
      </div>

      {/* 2-Column Horizontal Dish Cards with Circular Thumbnails (exact screenshot match) */}
      <div className="mx-auto mt-8 grid max-w-5xl gap-4 md:grid-cols-2">
        {currentTab.items.slice(0, 8).map((item) => (
          <article
            key={item.id}
            className="flex items-center gap-4 rounded-xl border border-[#1A2D1F]/15 bg-white p-4 shadow-xs transition hover:shadow-md"
          >
            {item.image && (
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[#FF9C00]/40 bg-[#1A2D1F]/5 sm:h-20 sm:w-20">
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
                <h3 className="font-serif-heading text-base font-semibold text-[#1A2D1F] sm:text-lg">
                  {item.name}
                </h3>
                <span className="hidden flex-1 border-b border-dotted border-[#1A2D1F]/35 sm:block" />
                {item.price && (
                  <span className="shrink-0 font-serif-heading text-base font-semibold text-[#1A2D1F]">
                    {item.price}
                  </span>
                )}
              </div>
              {item.description && (
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#54595F]">
                  {item.description}
                </p>
              )}
            </div>
          </article>
        ))}
      </div>

      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link
          href="/our-menu/"
          className="rounded-full bg-[#FF9C00] px-7 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#e08900]"
        >
          Explore Our Menu
        </Link>
        <a
          href={orderOnlineUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-[#1A2D1F]/30 bg-white px-7 py-2.5 text-sm font-medium text-[#1A2D1F] transition hover:border-[#FF9C00]"
        >
          Order Online
        </a>
      </div>
    </div>
  );
}
