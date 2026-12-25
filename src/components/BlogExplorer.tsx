"use client";

import Link from "next/link";
import { useState } from "react";
import type { CmsPost } from "@/lib/cms-types";
import { SmartImage } from "./SmartImage";

const PAGE_SIZE = 6;

export function BlogExplorer({ posts }: { posts: CmsPost[] }) {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(posts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = posts.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function goToPage(nextPage: number) {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div>
      {visible.length === 0 ? (
        <div className="rounded-xl border border-[#1a2d1f]/10 bg-white p-10 text-center text-[#525c55]">
          No articles published yet.
        </div>
      ) : (
        <div className="space-y-9">
          {visible.map((post) => (
            <article
              key={post.slug}
              className="group overflow-hidden rounded-lg border border-[#1a2d1f]/12 bg-white shadow-xs transition hover:shadow-md"
            >
              {post.featuredImage && (
                <Link
                  href={`/${post.slug}/`}
                  className="relative block aspect-[16/9] overflow-hidden bg-[#1a2d1f]/5"
                >
                  <SmartImage
                    src={post.featuredImage}
                    alt={post.featuredImageAlt || post.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 760px"
                    className="object-cover transition duration-500"
                  />
                </Link>
              )}
              <div className="p-5 sm:p-6">
                <h2 className="text-xl font-semibold leading-snug text-[#1A2D1F]  sm:text-[24px]">
                  <Link href={`/${post.slug}/`}>{post.title}</Link>
                </h2>

                <div className="mt-2 flex flex-wrap items-center gap-x-2 text-xs text-[#69727d]">
                  <span>
                    Published:{" "}
                    <time dateTime={post.date}>
                      {new Date(post.date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </time>
                  </span>
                  {post.modified && (
                    <span>
                      • Updated:{" "}
                      <time dateTime={post.modified}>
                        {new Date(post.modified).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </time>
                    </span>
                  )}
                </div>

                {(post.excerpt || post.description) && (
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#363d39]">
                    {post.excerpt || post.description}
                  </p>
                )}

                <div className="mt-4">
                  <Link
                    href={`/${post.slug}/`}
                    className="text-[15px] font-medium text-[#F99A08] transition hover:text-[#1A2D1F]"
                  >
                    Read More »
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Elementor-style Previous / Next Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="Blog pagination"
          className="mt-10 flex items-center justify-between border-t border-[#1a2d1f]/10 pt-6 text-sm font-medium"
        >
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => goToPage(safePage - 1)}
            className="rounded-full border border-[#1a2d1f]/20 px-4 py-2 text-[#1A2D1F] transition hover:border-[#F99A08] hover:text-[#F99A08] disabled:pointer-events-none disabled:opacity-40"
          >
            « Previous
          </button>

          <span className="text-xs text-[#69727d]">
            Page {safePage} of {totalPages}
          </span>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => goToPage(safePage + 1)}
            className="rounded-full border border-[#1a2d1f]/20 px-4 py-2 text-[#1A2D1F] transition hover:border-[#F99A08] hover:text-[#F99A08] disabled:pointer-events-none disabled:opacity-40"
          >
            Next »
          </button>
        </nav>
      )}
    </div>
  );
}
