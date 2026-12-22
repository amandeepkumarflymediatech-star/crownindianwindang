"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Calendar, Search } from "lucide-react";
import type { CmsPost } from "@/lib/cms-types";
import type { TaxonomyItem } from "@/lib/site-data";

const PAGE_SIZE = 12;

export function BlogExplorer({
  posts,
  categories,
}: {
  posts: CmsPost[];
  categories: TaxonomyItem[];
}) {
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState("ALL");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      const catMatch = activeCat === "ALL" || p.categories.includes(activeCat);
      const qMatch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [posts, query, activeCat]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div>
      {/* Search & Category Filter */}
      <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-[#1a2d1f]/10 bg-white p-4 shadow-sm sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#69727d]" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search culinary articles, dishes, catering guides..."
            aria-label="Search blog posts"
            className="w-full rounded-full border border-[#1a2d1f]/20 bg-[#faf7f0] py-2.5 pl-10 pr-4 text-sm text-[#0f1f14] focus:border-[#ff9c00] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveCat("ALL");
              setPage(1);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              activeCat === "ALL"
                ? "bg-[#ff9c00] text-[#0f1f14]"
                : "border border-[#1a2d1f]/20 bg-white text-[#0f1f14] hover:border-[#ff9c00]"
            }`}
          >
            All ({posts.length})
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => {
                setActiveCat(c.slug);
                setPage(1);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                activeCat === c.slug
                  ? "bg-[#ff9c00] text-[#0f1f14]"
                  : "border border-[#1a2d1f]/20 bg-white text-[#0f1f14] hover:border-[#ff9c00]"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Posts Grid */}
      {visible.length === 0 ? (
        <div className="rounded-2xl border border-[#1a2d1f]/10 bg-white p-10 text-center text-[#525c55]">
          No articles matched your search.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          {visible.map((post) => (
            <article
              key={post.slug}
              className="group flex flex-col overflow-hidden rounded-xl border border-[#1a2d1f]/10 bg-white shadow-xs transition hover:shadow-md"
            >
              {post.featuredImage && (
                <Link
                  href={`/${post.slug}/`}
                  className="aspect-[16/9] overflow-hidden bg-[#1a2d1f]/5"
                >
                  <img
                    src={post.featuredImage}
                    alt={post.featuredImageAlt || post.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </Link>
              )}
              <div className="flex flex-1 flex-col p-5">
                <h2 className="line-clamp-2 text-[20px] font-semibold leading-snug text-black group-hover:text-[#F99A08]">
                  <Link href={`/${post.slug}/`}>{post.title}</Link>
                </h2>
                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#69727d]">
                  <Calendar className="h-3.5 w-3.5 text-[#F99A08]" />
                  <time dateTime={post.date}>
                    {new Date(post.date).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </time>
                </div>
                {post.description && (
                  <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-black/80">
                    {post.description}
                  </p>
                )}
                <div className="mt-auto pt-4">
                  <Link
                    href={`/${post.slug}/`}
                    className="text-[16px] font-medium text-[#F99A08] hover:text-[#1A2D1F]"
                  >
                    Read More »
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {Array.from({ length: totalPages }).map((_, i) => {
            const num = i + 1;
            return (
              <button
                key={num}
                type="button"
                onClick={() => {
                  setPage(num);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`h-9 w-9 rounded-full text-sm font-semibold transition ${
                  num === safePage
                    ? "bg-[#0f1f14] text-white"
                    : "border border-[#1a2d1f]/20 bg-white text-[#0f1f14] hover:border-[#ff9c00]"
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
