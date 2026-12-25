"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { SmartImage } from "./SmartImage";

export interface GalleryImageItem {
  src: string;
  alt: string;
  title?: string;
  caption?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export function ImageLightboxGrid({
  images,
  columns = "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  aspect = "4/3",
  rounded = true,
  gap = "gap-6",
}: {
  images: GalleryImageItem[];
  columns?: string;
  aspect?: "auto" | "4/3" | "square";
  rounded?: boolean;
  gap?: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <>
      <div className={`grid ${gap} ${columns}`}>
        {images.map((img, i) => {
          const hasDetails = Boolean(img.title || img.caption || img.ctaHref);
          return (
            <div
              key={img.src + i}
              className={`group flex flex-col overflow-hidden border border-[#1A2D1F]/12 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${
                rounded ? "rounded-2xl" : "rounded-xl"
              }`}
            >
              <button
                type="button"
                onClick={() => setActiveIndex(i)}
                className="relative w-full overflow-hidden bg-white text-left"
                aria-label={`Preview ${img.title || img.alt}`}
              >
                {aspect === "auto" ? (
                  <SmartImage
                    src={img.src}
                    alt={img.alt}
                    width={800}
                    height={1000}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="block h-auto w-full object-contain transition duration-500 group-hover:scale-[1.02]"
                  />
                ) : (
                  <div
                    className={`relative ${aspect === "square" ? "aspect-square" : "aspect-[4/3]"} w-full overflow-hidden`}
                  >
                    <SmartImage
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                )}
              </button>

              {hasDetails && (
                <div className="flex flex-1 flex-col justify-between border-t border-[#1A2D1F]/10 p-4">
                  <div>
                    {img.title && (
                      <h2 className="font-serif-heading text-lg font-semibold text-[#1A2D1F]">
                        {img.title}
                      </h2>
                    )}
                    {img.caption && (
                      <p className="mt-1.5 text-xs leading-relaxed text-[#54595F] sm:text-[13px]">
                        {img.caption}
                      </p>
                    )}
                  </div>

                  {img.ctaHref && (
                    <div className="mt-4">
                      {img.ctaHref.startsWith("http") ? (
                        <a
                          href={img.ctaHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center rounded-full bg-[#FF9C00] px-4 py-2 text-xs font-semibold text-[#1A2D1F] transition hover:bg-[#e08900]"
                        >
                          {img.ctaLabel || "Order Online"}
                        </a>
                      ) : (
                        <Link
                          href={img.ctaHref}
                          className="inline-flex w-full items-center justify-center rounded-full bg-[#1A2D1F] px-4 py-2 text-xs font-semibold text-white transition hover:bg-black"
                        >
                          {img.ctaLabel || "View Details"}
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Close lightbox"
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-[#ff9c00] hover:text-[#1a2d1f]"
          >
            <X className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveIndex((activeIndex - 1 + images.length) % images.length);
            }}
            aria-label="Previous image"
            className="absolute left-4 rounded-full bg-white/15 p-3 text-white hover:bg-[#ff9c00] hover:text-[#1a2d1f]"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <div className="max-h-[85vh] max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <img
              src={images[activeIndex].src}
              alt={images[activeIndex].alt}
              className="max-h-[85vh] w-auto rounded-xl object-contain"
            />
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveIndex((activeIndex + 1) % images.length);
            }}
            aria-label="Next image"
            className="absolute right-4 rounded-full bg-white/15 p-3 text-white hover:bg-[#ff9c00] hover:text-[#1a2d1f]"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      )}
    </>
  );
}
