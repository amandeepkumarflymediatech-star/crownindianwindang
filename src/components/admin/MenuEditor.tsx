"use client";

import { useState } from "react";
import { Plus, RefreshCw, Save, Trash2, Upload } from "lucide-react";
import type { CmsDishItem, CmsMenuCategory } from "@/lib/cms-types";
import { AdminPagination } from "./AdminPagination";
import { swalConfirm, swalInfo, swalPrompt } from "@/lib/swal";

const CATS_PER_PAGE = 10;
const DISHES_PER_PAGE = 10;

export function MenuEditor({
  initialCategories,
  onNotify,
}: {
  initialCategories: CmsMenuCategory[];
  onNotify: (msg: string) => void;
}) {
  const [categories, setCategories] = useState<CmsMenuCategory[]>(initialCategories);
  const [selectedCatId, setSelectedCatId] = useState<string>(initialCategories[0]?.id || "");
  const [catPage, setCatPage] = useState(1);
  const [dishPage, setDishPage] = useState(1);
  const [saving, setSaving] = useState(false);

  const activeCategory = categories.find((c) => c.id === selectedCatId) || categories[0];

  const totalCatPages = Math.max(1, Math.ceil(categories.length / CATS_PER_PAGE));
  const safeCatPage = Math.min(catPage, totalCatPages);
  const visibleCats = categories.slice(
    (safeCatPage - 1) * CATS_PER_PAGE,
    safeCatPage * CATS_PER_PAGE
  );

  const dishes = activeCategory?.items || [];
  const totalDishPages = Math.max(1, Math.ceil(dishes.length / DISHES_PER_PAGE));
  const safeDishPage = Math.min(dishPage, totalDishPages);
  const visibleDishes = dishes.slice(
    (safeDishPage - 1) * DISHES_PER_PAGE,
    safeDishPage * DISHES_PER_PAGE
  );

  async function saveAll(nextCats: CmsMenuCategory[]) {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/menu/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categories: nextCats }),
      });
      if (res.ok) {
        onNotify("Menu updated live across Home & Our Menu.");
      } else {
        onNotify("Failed to save menu.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function refreshMenu() {
    const res = await fetch("/api/admin/menu/", { cache: "no-store" });
    if (!res.ok) {
      onNotify("Failed to load menu categories.");
      return;
    }
    const data = (await res.json()) as { categories?: CmsMenuCategory[] };
    if (data.categories) {
      setCategories(data.categories);
      void swalInfo("Menu Reloaded", `Loaded ${data.categories.length} menu categories.`);
    }
  }

  async function addCategory() {
    const title = await swalPrompt("New Menu Category", "e.g. Chef Specials");
    if (!title) return;
    const id = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const next = [...categories, { id: id || `cat-${Date.now()}`, title, items: [] }];
    setCategories(next);
    setSelectedCatId(next[next.length - 1].id);
    setCatPage(Math.ceil(next.length / CATS_PER_PAGE));
    setDishPage(1);
    void swalInfo("Category Added", `Added "${title}". Click Save Menu Changes to publish.`);
  }

  async function deleteCategory(catId: string) {
    const ok = await swalConfirm(
      "Delete Category?",
      "Delete this entire menu category and all of its dishes?",
      "Delete Category"
    );
    if (!ok) return;
    const next = categories.filter((c) => c.id !== catId);
    setCategories(next);
    setSelectedCatId(next[0]?.id || "");
    setDishPage(1);
    void swalInfo("Category Removed", "Click Save Menu Changes to persist deletion.");
  }

  function updateDish(catId: string, dishId: string, patch: Partial<CmsDishItem>) {
    setCategories((prev) =>
      prev.map((c) =>
        c.id === catId
          ? { ...c, items: c.items.map((d) => (d.id === dishId ? { ...d, ...patch } : d)) }
          : c
      )
    );
  }

  function addDish(catId: string) {
    const newDish: CmsDishItem = {
      id: `${catId}-${Date.now()}`,
      name: "New Dish",
      price: "$19.90",
      description: "",
      dietary: [],
      image: "",
      alt: "",
      featured: false,
    };
    setCategories((prev) =>
      prev.map((c) => (c.id === catId ? { ...c, items: [newDish, ...c.items] } : c))
    );
    setDishPage(1);
  }

  async function deleteDish(catId: string, dishId: string) {
    const ok = await swalConfirm(
      "Remove Dish?",
      "Remove this dish from the category?",
      "Remove"
    );
    if (!ok) return;
    setCategories((prev) =>
      prev.map((c) =>
        c.id === catId ? { ...c, items: c.items.filter((d) => d.id !== dishId) } : c
      )
    );
    void swalInfo("Dish Removed", "Click Save Menu Changes to apply.");
  }

  async function uploadDishImage(catId: string, dishId: string, file: File) {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload/", { method: "POST", body: fd });
    const data = (await res.json()) as { url?: string; error?: string };
    if (res.ok && data.url) {
      updateDish(catId, dishId, { image: data.url });
      onNotify("Image uploaded. Click Save Menu Changes to publish.");
    } else {
      onNotify(data.error || "Image upload failed.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-heading text-xl text-[#0f1f14] sm:text-2xl">Menu Manager</h2>
          <p className="text-xs text-[#525c55]">
            Edit dishes, prices, dietary badges, and images across {categories.length} categories.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={refreshMenu}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#0f1f14]/20 bg-white px-4 py-2 text-xs font-semibold text-[#0f1f14] hover:border-[#ff9c00]"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[#ff9c00]" />
            Refresh
          </button>
          <button
            type="button"
            onClick={addCategory}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#0f1f14]/20 bg-white px-4 py-2 text-xs font-semibold text-[#0f1f14] hover:border-[#ff9c00]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Category
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveAll(categories)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#ff9c00] px-5 py-2 text-xs font-semibold text-[#0f1f14] shadow-sm hover:bg-[#e08900] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save Menu Changes"}
          </button>
        </div>
      </div>

      {/* Paginated Category Selector */}
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {visibleCats.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setSelectedCatId(c.id);
                setDishPage(1);
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                activeCategory?.id === c.id
                  ? "bg-[#0f1f14] text-white"
                  : "border border-[#1a2d1f]/15 bg-white text-[#0f1f14] hover:border-[#ff9c00]"
              }`}
            >
              {c.title} ({c.items.length})
            </button>
          ))}
        </div>
        <AdminPagination
          totalItems={categories.length}
          pageSize={CATS_PER_PAGE}
          currentPage={safeCatPage}
          onPageChange={setCatPage}
          label="categories"
        />
      </div>

      {activeCategory && (
        <div className="space-y-3 rounded-2xl border border-[#1a2d1f]/10 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1a2d1f]/10 pb-3">
            <input
              type="text"
              value={activeCategory.title}
              onChange={(e) =>
                setCategories((prev) =>
                  prev.map((c) =>
                    c.id === activeCategory.id ? { ...c, title: e.target.value } : c
                  )
                )
              }
              aria-label="Category title"
              className="font-serif-heading rounded-xl border border-[#1a2d1f]/15 px-3 py-1.5 text-base text-[#0f1f14]"
            />

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => addDish(activeCategory.id)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0f1f14] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1e3a27]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Dish
              </button>
              <button
                type="button"
                onClick={() => deleteCategory(activeCategory.id)}
                className="inline-flex items-center gap-1 rounded-full border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {visibleDishes.map((dish) => (
              <div
                key={dish.id}
                className="grid gap-3 rounded-xl border border-[#1a2d1f]/10 bg-[#faf7f0] p-3 sm:grid-cols-12"
              >
                <div className="sm:col-span-4">
                  <div className="aspect-[16/10] overflow-hidden rounded-lg border border-[#1a2d1f]/10 bg-white">
                    {dish.image ? (
                      <img
                        src={dish.image}
                        alt={dish.alt || dish.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[11px] text-[#69727d]">
                        No Image
                      </div>
                    )}
                  </div>
                  <label className="mt-1.5 inline-flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#1a2d1f]/15 bg-white px-2 py-1 text-[11px] font-medium text-[#0f1f14] hover:border-[#ff9c00]">
                    <Upload className="h-3 w-3 text-[#ff9c00]" />
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void uploadDishImage(activeCategory.id, dish.id, f);
                      }}
                    />
                  </label>
                </div>

                <div className="space-y-2 sm:col-span-8">
                  <div className="grid gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      value={dish.name}
                      onChange={(e) =>
                        updateDish(activeCategory.id, dish.id, { name: e.target.value })
                      }
                      placeholder="Dish name"
                      className="rounded-lg border border-[#1a2d1f]/15 bg-white px-2.5 py-1.5 text-xs font-medium sm:col-span-2"
                    />
                    <input
                      type="text"
                      value={dish.price}
                      onChange={(e) =>
                        updateDish(activeCategory.id, dish.id, { price: e.target.value })
                      }
                      placeholder="$19.90"
                      className="rounded-lg border border-[#1a2d1f]/15 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>

                  <textarea
                    rows={2}
                    value={dish.description}
                    onChange={(e) =>
                      updateDish(activeCategory.id, dish.id, { description: e.target.value })
                    }
                    placeholder="Dish description"
                    className="w-full rounded-lg border border-[#1a2d1f]/15 bg-white px-2.5 py-1 text-[11px]"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex flex-wrap items-center gap-2">
                      {["V", "GF", "N"].map((tag) => {
                        const checked = dish.dietary.includes(tag);
                        return (
                          <label key={tag} className="inline-flex cursor-pointer items-center gap-1">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => {
                                const next = checked
                                  ? dish.dietary.filter((t) => t !== tag)
                                  : [...dish.dietary, tag];
                                updateDish(activeCategory.id, dish.id, { dietary: next });
                              }}
                            />
                            <span>{tag}</span>
                          </label>
                        );
                      })}
                      <label className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#b86e00]">
                        <input
                          type="checkbox"
                          checked={Boolean(dish.featured)}
                          onChange={(e) =>
                            updateDish(activeCategory.id, dish.id, { featured: e.target.checked })
                          }
                        />
                        <span>Home</span>
                      </label>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteDish(activeCategory.id, dish.id)}
                      className="inline-flex items-center gap-1 font-medium text-red-600 hover:underline"
                    >
                      <Trash2 className="h-3 w-3" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <AdminPagination
            totalItems={dishes.length}
            pageSize={DISHES_PER_PAGE}
            currentPage={safeDishPage}
            onPageChange={setDishPage}
            label="dishes"
          />
        </div>
      )}
    </div>
  );
}
