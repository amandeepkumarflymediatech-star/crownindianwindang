"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { DishCardItem } from "@/lib/home-data";
import { SmartImage } from "./SmartImage";

export interface OccasionTabGroup {
  id: string;
  label: string;
  items: DishCardItem[];
}

export function OccasionMenuTabs({ tabs }: { tabs: OccasionTabGroup[] }) {
  const displayTabs = tabs.slice(0, 4);
  const [activeTab, setActiveTab] = useState(displayTabs[0]?.id || "");
  const currentTab = displayTabs.find((t) => t.id === activeTab) || displayTabs[0];

  if (!currentTab) return null;

  return (
    <div>
      {/* Pill Tabs matching live screenshot */}
      <div className="flex flex-wrap justify-center gap-2 sm:gap-2.5">
        {displayTabs.map((tab) => {
          const active = tab.id === currentTab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-5 py-1.5 text-xs font-medium transition sm:text-[13px] ${
                active
                  ? "bg-[#FF9C00] text-[#1A2D1F] shadow-xs"
                  : "border border-[#1A2D1F]/30 bg-white text-[#1A2D1F] hover:border-[#FF9C00]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 2-Column Horizontal Dish Cards matching exact live counts & dotted leader */}
      <div className="mx-auto mt-8 grid max-w-[960px] gap-4 md:grid-cols-2">
        {currentTab.items.map((item) => (
          <article
            key={item.name}
            className="flex items-center gap-4 rounded-xl border border-[#1A2D1F]/20 bg-white/95 px-4 py-3.5 shadow-2xs transition hover:border-[#FF9C00]/60"
          >
            {item.image && (
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-[#1A2D1F]/5 sm:h-[72px] sm:w-[72px]">
                <SmartImage
                  src={item.image}
                  alt={item.alt || item.name}
                  fill
                  sizes="72px"
                  className="object-cover"
                />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-serif-heading min-w-0 text-[15px] font-semibold text-[#1A2D1F] sm:text-base">
                  {item.name}
                </h3>
                <span className="hidden border-b border-dotted border-[#1A2D1F]/45 sm:block sm:min-w-[16px] sm:flex-1" />
                {item.price && (
                  <span className="shrink-0 font-serif-heading text-[15px] font-semibold text-[#1A2D1F] sm:text-base">
                    {item.price}
                  </span>
                )}
              </div>
              {item.description && (
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#54595F] sm:text-xs">
                  {item.description}
                </p>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Single Explore Our Menu CTA matching live screenshot */}
      <div className="mt-8 flex justify-center">
        <Link
          href="/our-menu/"
          className="rounded-full bg-[#FF9C00] px-7 py-2.5 text-xs font-semibold text-[#1A2D1F] shadow-xs transition hover:bg-[#e08900] sm:text-sm"
        >
          Explore Our Menu
        </Link>
      </div>
    </div>
  );
}

export function TestimonialsCarousel({
  testimonials,
}: {
  testimonials: Array<{ author: string; quote: string }>;
}) {
  const [startIdx, setStartIdx] = useState(0);
  const count = testimonials.length;
  if (count === 0) return null;

  const visibleCount = Math.min(3, count);
  const visible = Array.from({ length: visibleCount }, (_, i) => {
    return testimonials[(startIdx + i) % count];
  });

  return (
    <div className="relative mt-10 flex items-center gap-2 sm:gap-4">
      <button
        type="button"
        onClick={() => setStartIdx((prev) => (prev - 1 + count) % count)}
        aria-label="Previous testimonial"
        className="shrink-0 rounded-full p-1.5 text-[#54595F] transition hover:bg-[#FF9C00]/10 hover:text-[#1A2D1F]"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <div className="grid flex-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((t, i) => (
          <blockquote
            key={`${t.author}-${i}`}
            className={`bg-white/90 p-3 sm:p-4 ${
              i === 0 ? "block" : i === 1 ? "hidden sm:block" : "hidden lg:block"
            }`}
          >
            <div className="flex items-center justify-between border-b border-gray-200 pb-2">
              <span className="font-display text-xs font-semibold tracking-wider text-[#1A2D1F] uppercase sm:text-sm">
                {t.author}
              </span>
              <span className="text-sm font-bold text-[#333]" aria-hidden="true">
                G
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#54595F] sm:text-[13px]">
              {t.quote}
            </p>
          </blockquote>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setStartIdx((prev) => (prev + 1) % count)}
        aria-label="Next testimonial"
        className="shrink-0 rounded-full p-1.5 text-[#54595F] transition hover:bg-[#FF9C00]/10 hover:text-[#1A2D1F]"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
