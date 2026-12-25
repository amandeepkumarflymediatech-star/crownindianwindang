"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { SmartImage } from "./SmartImage";

export interface GalleryImageItem {
  src: string;
  alt: string;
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
        {images.map((img, i) => (
          <button
            key={img.src + i}
            type="button"
            onClick={() => setActiveIndex(i)}
            className={`group relative overflow-hidden border border-[#1A2D1F]/10 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${
              rounded ? "rounded-2xl" : ""
            }`}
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
        ))}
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
