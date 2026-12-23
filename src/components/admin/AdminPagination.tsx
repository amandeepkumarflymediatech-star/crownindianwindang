"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

export function AdminPagination({
  totalItems,
  pageSize,
  currentPage,
  onPageChange,
  label = "items",
}: {
  totalItems: number;
  pageSize: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  label?: string;
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const start = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);

  if (totalItems <= pageSize) return null;

  const pageNumbers: number[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= safePage - 1 && i <= safePage + 1)
    ) {
      pageNumbers.push(i);
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1a2d1f]/10 bg-white px-4 py-2.5 text-xs text-[#525c55]">
      <span>
        Showing <strong>{start}–{end}</strong> of <strong>{totalItems}</strong> {label}
      </span>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          aria-label="Previous page"
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#1a2d1f]/15 px-2.5 font-medium text-[#0f1f14] transition hover:border-[#ff9c00] disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Prev
        </button>

        {pageNumbers.map((num, idx) => {
          const prevNum = pageNumbers[idx - 1];
          const showDots = prevNum !== undefined && num - prevNum > 1;
          return (
            <span key={num} className="inline-flex items-center gap-1.5">
              {showDots && <span className="px-1 text-[#69727d]">…</span>}
              <button
                type="button"
                onClick={() => onPageChange(num)}
                className={`h-8 min-w-8 rounded-lg px-2 font-semibold transition ${
                  num === safePage
                    ? "bg-[#0f1f14] text-white"
                    : "border border-[#1a2d1f]/15 text-[#0f1f14] hover:border-[#ff9c00]"
                }`}
              >
                {num}
              </button>
            </span>
          );
        })}

        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          aria-label="Next page"
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#1a2d1f]/15 px-2.5 font-medium text-[#0f1f14] transition hover:border-[#ff9c00] disabled:opacity-40"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
