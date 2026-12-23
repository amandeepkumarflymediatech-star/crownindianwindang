"use client";

import { useState } from "react";
import { Minus, Plus, ChevronDown } from "lucide-react";

export interface DynamicFaqItem {
  question: string;
  answer?: string;
  answerHtml?: string;
}

export function FaqAccordion({
  items,
  variant = "light",
}: {
  items: DynamicFaqItem[];
  variant?: "light" | "dark";
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (variant === "dark") {
    return (
      <div className="space-y-2">
        {items.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="border border-white/25 bg-transparent text-white transition"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition hover:bg-white/5"
              >
                <span className="text-sm font-medium sm:text-[15px]">{item.question}</span>
                {isOpen ? (
                  <Minus className="h-4 w-4 shrink-0 text-white" />
                ) : (
                  <Plus className="h-4 w-4 shrink-0 text-white" />
                )}
              </button>
              {isOpen && (
                <div className="border-t border-white/15 px-5 py-4 text-xs leading-relaxed text-white/85 sm:text-sm">
                  {item.answerHtml ? (
                    <div dangerouslySetInnerHTML={{ __html: item.answerHtml }} />
                  ) : (
                    <p>{item.answer}</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="divide-y divide-[#1a2d1f]/10 rounded-3xl border border-[#1a2d1f]/12 bg-white shadow-sm">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={idx} className="px-5 py-4 sm:px-7">
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 text-left font-medium text-[#0f1f14] transition-colors hover:text-[#c77600]"
            >
              <span className="text-sm font-semibold sm:text-base md:text-lg">
                {item.question}
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-[#ff9c00] transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              item.answerHtml ? (
                <div
                  className="prose prose-sm mt-3 max-w-none text-sm leading-relaxed text-[#525c55]"
                  dangerouslySetInnerHTML={{ __html: item.answerHtml }}
                />
              ) : (
                <p className="mt-3 text-sm leading-relaxed text-[#525c55]">{item.answer}</p>
              )
            )}
          </div>
        );
      })}
    </div>
  );
}
