"use client";

import { useState, type DragEvent } from "react";
import { FolderOpen, ImageIcon, Loader2, Upload, X } from "lucide-react";
import { AdminPagination } from "./AdminPagination";

const LIBRARY_PER_PAGE = 10;

export function SeoOgImageField({
  value,
  onChange,
  onNotify,
  label = "SEO OG Image",
  folder = "seo",
}: {
  value: string;
  onChange: (url: string) => void;
  onNotify: (msg: string) => void;
  label?: string;
  folder?: "seo" | "admin";
}) {
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryImages, setLibraryImages] = useState<string[]>([]);
  const [loadingLib, setLoadingLib] = useState(false);
  const [libPage, setLibPage] = useState(1);

  async function uploadFile(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      const res = await fetch("/api/admin/upload/", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        onNotify(data.error || "Failed to upload image.");
        return;
      }
      onChange(data.url);
      onNotify(
        (data as { storage?: string }).storage === "sftp"
          ? "Image uploaded to WHM storage."
          : "Image uploaded."
      );
    } finally {
      setUploading(false);
    }
  }

  async function openLibrary() {
    setLibraryOpen(true);
    setLibPage(1);
    setLoadingLib(true);
    try {
      const res = await fetch("/api/admin/upload/", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { images?: string[] };
        setLibraryImages(data.images || []);
      }
    } finally {
      setLoadingLib(false);
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void uploadFile(file);
    }
  }

  const totalLibPages = Math.max(1, Math.ceil(libraryImages.length / LIBRARY_PER_PAGE));
  const safeLibPage = Math.min(libPage, totalLibPages);
  const visibleLib = libraryImages.slice(
    (safeLibPage - 1) * LIBRARY_PER_PAGE,
    safeLibPage * LIBRARY_PER_PAGE
  );

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-[#0f1f14]">{label}</label>
        <span className="text-[10px] text-[#69727d]">1200×630 recommended</span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-wrap items-center gap-2.5 rounded-xl border p-2 transition ${
          dragging
            ? "border-[#ff9c00] bg-[#ff9c00]/10"
            : "border-[#1a2d1f]/15 bg-white"
        }`}
      >
        {/* Preview Thumbnail */}
        <div className="flex h-12 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#1a2d1f]/10 bg-[#faf7f0]">
          {value ? (
            <img src={value} alt="SEO OG preview" className="h-full w-full object-cover" />
          ) : (
            <ImageIcon className="h-4 w-4 text-[#69727d]" />
          )}
        </div>

        {/* Input + Controls */}
        <div className="min-w-[180px] flex-1 space-y-1.5">
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="/wp-content/uploads/seo/..."
              className="flex-1 rounded-lg border border-[#1a2d1f]/15 px-2.5 py-1 text-xs"
            />
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                aria-label="Clear OG image"
                className="rounded-lg border border-[#1a2d1f]/15 p-1 text-[#525c55] hover:bg-red-50 hover:text-red-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <label className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#ff9c00] px-3 py-1 text-[11px] font-semibold text-[#0f1f14] hover:bg-[#e08900]">
              {uploading ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Upload className="h-3 w-3" />
              )}
              {uploading ? "Uploading..." : "Upload From Device"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void uploadFile(f);
                }}
              />
            </label>

            <button
              type="button"
              onClick={openLibrary}
              className="inline-flex items-center gap-1 rounded-full border border-[#1a2d1f]/20 bg-[#faf7f0] px-3 py-1 text-[11px] font-semibold text-[#0f1f14] hover:border-[#ff9c00]"
            >
              <FolderOpen className="h-3 w-3 text-[#ff9c00]" />
              Media Library
            </button>
          </div>
        </div>
      </div>

      {/* Compact Modal Picker for Uploaded Local Images */}
      {libraryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-2xl space-y-3 rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif-heading text-lg text-[#0f1f14]">
                  Select Image ({libraryImages.length})
                </h3>
                <p className="text-[11px] text-[#525c55]">
                  Click any image from your media library or upload a new file.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLibraryOpen(false)}
                className="rounded-lg p-1.5 text-[#525c55] hover:bg-gray-100"
                aria-label="Close local image library"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {loadingLib ? (
              <div className="py-10 text-center text-xs text-[#525c55]">
                Loading local images...
              </div>
            ) : visibleLib.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#525c55]">
                No local images found yet. Upload one from your device.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {visibleLib.map((url) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => {
                      onChange(url);
                      setLibraryOpen(false);
                      onNotify("Selected local OG image.");
                    }}
                    className={`group overflow-hidden rounded-xl border text-left transition hover:border-[#ff9c00] ${
                      value === url
                        ? "border-2 border-[#ff9c00]"
                        : "border-[#1a2d1f]/15"
                    }`}
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-[#faf7f0]">
                      <img src={url} alt={url} className="h-full w-full object-cover" />
                    </div>
                    <p className="truncate px-2 py-1 text-[10px] text-[#525c55]">
                      {url.split("/").pop()}
                    </p>
                  </button>
                ))}
              </div>
            )}

            <AdminPagination
              totalItems={libraryImages.length}
              pageSize={LIBRARY_PER_PAGE}
              currentPage={safeLibPage}
              onPageChange={setLibPage}
              label="images"
            />
          </div>
        </div>
      )}
    </div>
  );
}
