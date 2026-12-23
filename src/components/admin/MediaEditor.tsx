"use client";

import { useState } from "react";
import { Plus, RefreshCw, Save, Trash2, Upload } from "lucide-react";
import type { CmsMediaCard } from "@/lib/cms-types";
import { AdminPagination } from "./AdminPagination";
import { swalConfirm, swalInfo, swalPrompt } from "@/lib/swal";

const OFFERS_PER_PAGE = 10;
const GALLERY_PER_PAGE = 10;

export function MediaEditor({
  initialOffers,
  initialGallery,
  onNotify,
}: {
  initialOffers: CmsMediaCard[];
  initialGallery: CmsMediaCard[];
  onNotify: (msg: string) => void;
}) {
  const [offers, setOffers] = useState<CmsMediaCard[]>(initialOffers);
  const [gallery, setGallery] = useState<CmsMediaCard[]>(initialGallery);
  const [subTab, setSubTab] = useState<"offers" | "gallery">("offers");
  const [offerPage, setOfferPage] = useState(1);
  const [galleryPage, setGalleryPage] = useState(1);
  const [saving, setSaving] = useState(false);

  const totalOfferPages = Math.max(1, Math.ceil(offers.length / OFFERS_PER_PAGE));
  const safeOfferPage = Math.min(offerPage, totalOfferPages);
  const visibleOffers = offers.slice(
    (safeOfferPage - 1) * OFFERS_PER_PAGE,
    safeOfferPage * OFFERS_PER_PAGE
  );

  const totalGalleryPages = Math.max(1, Math.ceil(gallery.length / GALLERY_PER_PAGE));
  const safeGalleryPage = Math.min(galleryPage, totalGalleryPages);
  const visibleGallery = gallery.slice(
    (safeGalleryPage - 1) * GALLERY_PER_PAGE,
    safeGalleryPage * GALLERY_PER_PAGE
  );

  async function saveMedia() {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/media/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offers, gallery }),
      });
      if (res.ok) {
        onNotify("Offers & Gallery saved live.");
      } else {
        onNotify("Failed to save media.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function uploadAndAdd(target: "offers" | "gallery", file: File) {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload/", { method: "POST", body: fd });
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !data.url) {
      onNotify(data.error || "Upload failed.");
      return;
    }
    const item: CmsMediaCard = {
      id: `${target}-${Date.now()}`,
      title: file.name.replace(/\.[^.]+$/, ""),
      image: data.url,
      alt: "Crown Indian Cuisine Windang",
      active: true,
    };
    if (target === "offers") {
      setOffers((prev) => [item, ...prev]);
      setOfferPage(1);
    } else {
      setGallery((prev) => [item, ...prev]);
      setGalleryPage(1);
    }
    onNotify("Photo uploaded! Click Save Offers & Gallery to publish.");
  }

  async function refreshMedia() {
    const res = await fetch("/api/admin/media/", { cache: "no-store" });
    if (!res.ok) {
      onNotify("Failed to reload media.");
      return;
    }
    const data = (await res.json()) as {
      offers?: CmsMediaCard[];
      gallery?: CmsMediaCard[];
    };
    if (data.offers && data.gallery) {
      setOffers(data.offers);
      setGallery(data.gallery);
      void swalInfo(
        "Media Reloaded",
        `Loaded ${data.offers.length} offers and ${data.gallery.length} gallery photos.`
      );
    }
  }

  async function addGalleryByUrl() {
    const url = await swalPrompt(
      "Add Gallery Photo by URL",
      "e.g. /wp-content/uploads/2025/10/photo.jpg"
    );
    if (!url) return;
    setGallery((prev) => [
      {
        id: `gallery-${Date.now()}`,
        title: "New Photo",
        image: url,
        alt: "Crown Indian Cuisine Windang",
      },
      ...prev,
    ]);
    setGalleryPage(1);
    void swalInfo("Photo Added", "Click Save Offers & Gallery to publish.");
  }

  async function removeOffer(id: string) {
    const ok = await swalConfirm("Delete Offer Flyer?", "Remove this promotional offer?", "Remove");
    if (!ok) return;
    setOffers((prev) => prev.filter((o) => o.id !== id));
    void swalInfo("Offer Removed", "Click Save Offers & Gallery to save.");
  }

  async function removeGalleryPhoto(id: string) {
    const ok = await swalConfirm("Delete Photo?", "Remove this photo from gallery?", "Remove");
    if (!ok) return;
    setGallery((prev) => prev.filter((g) => g.id !== id));
    void swalInfo("Photo Removed", "Click Save Offers & Gallery to save.");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-heading text-xl text-[#0f1f14] sm:text-2xl">
            Offers &amp; Gallery
          </h2>
          <p className="text-xs text-[#525c55]">
            Upload new promotional flyers or dining gallery photos and manage visibility.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={refreshMedia}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#0f1f14]/20 bg-white px-4 py-2 text-xs font-semibold text-[#0f1f14] hover:border-[#ff9c00]"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[#ff9c00]" />
            Refresh
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={saveMedia}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#ff9c00] px-5 py-2 text-xs font-semibold text-[#0f1f14] shadow-sm hover:bg-[#e08900]"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save Offers & Gallery"}
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setSubTab("offers")}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
            subTab === "offers"
              ? "bg-[#0f1f14] text-white"
              : "border border-[#1a2d1f]/15 bg-white text-[#0f1f14]"
          }`}
        >
          Special Offers ({offers.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab("gallery")}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
            subTab === "gallery"
              ? "bg-[#0f1f14] text-white"
              : "border border-[#1a2d1f]/15 bg-white text-[#0f1f14]"
          }`}
        >
          Photo Gallery ({gallery.length})
        </button>
      </div>

      {subTab === "offers" && (
        <div className="space-y-4 rounded-2xl border border-[#1a2d1f]/10 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif-heading text-lg text-[#0f1f14]">
              Special Offers ({offers.length})
            </h3>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0f1f14] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1e3a27]">
              <Upload className="h-3.5 w-3.5 text-[#ff9c00]" />
              Upload Offer Flyer
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void uploadAndAdd("offers", f);
                }}
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visibleOffers.map((item) => {
              const realIdx = offers.findIndex((o) => o.id === item.id);
              return (
                <div key={item.id} className="rounded-xl border border-[#1a2d1f]/10 bg-[#faf7f0] p-2.5">
                  <div className="aspect-[16/10] overflow-hidden rounded-lg bg-white">
                    <img src={item.image} alt={item.alt} className="h-full w-full object-contain" />
                  </div>
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => {
                      const next = [...offers];
                      next[realIdx] = { ...item, title: e.target.value };
                      setOffers(next);
                    }}
                    className="mt-2 w-full rounded-lg border border-[#1a2d1f]/15 bg-white px-2.5 py-1 text-xs font-medium"
                  />
                  <div className="mt-1.5 flex items-center justify-between text-xs">
                    <label className="inline-flex cursor-pointer items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={item.active !== false}
                        onChange={(e) => {
                          const next = [...offers];
                          next[realIdx] = { ...item, active: e.target.checked };
                          setOffers(next);
                        }}
                      />
                      <span>Active</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => void removeOffer(item.id)}
                      className="text-red-600 hover:underline"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <AdminPagination
            totalItems={offers.length}
            pageSize={OFFERS_PER_PAGE}
            currentPage={safeOfferPage}
            onPageChange={setOfferPage}
            label="offers"
          />
        </div>
      )}

      {subTab === "gallery" && (
        <div className="space-y-4 rounded-2xl border border-[#1a2d1f]/10 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif-heading text-lg text-[#0f1f14]">
              Photo Gallery ({gallery.length})
            </h3>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void addGalleryByUrl()}
                className="inline-flex items-center gap-1 rounded-full border border-[#1a2d1f]/20 px-3.5 py-1.5 text-xs font-semibold text-[#0f1f14]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add by URL
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0f1f14] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1e3a27]">
                <Upload className="h-3.5 w-3.5 text-[#ff9c00]" />
                Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void uploadAndAdd("gallery", f);
                  }}
                />
              </label>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {visibleGallery.map((item) => (
              <div
                key={item.id}
                className="group relative overflow-hidden rounded-xl border border-[#1a2d1f]/10"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#faf7f0]">
                  <img src={item.image} alt={item.alt} className="h-full w-full object-cover" />
                </div>
                <button
                  type="button"
                  onClick={() => void removeGalleryPhoto(item.id)}
                  aria-label="Remove photo"
                  className="absolute right-2 top-2 rounded-full bg-black/70 p-1.5 text-white hover:bg-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <AdminPagination
            totalItems={gallery.length}
            pageSize={GALLERY_PER_PAGE}
            currentPage={safeGalleryPage}
            onPageChange={setGalleryPage}
            label="gallery photos"
          />
        </div>
      )}
    </div>
  );
}
