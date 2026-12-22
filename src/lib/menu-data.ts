import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";
import { toLocalAsset } from "./site-data";

export interface MenuItem {
  id: string;
  name: string;
  price: string;
  description: string;
  dietary: string[];
  image: string;
  alt: string;
  category: string;
}

export interface MenuCategory {
  id: string;
  title: string;
  subtitle?: string;
  items: MenuItem[];
}

function parseDietaryAndName(rawHeading: string): { name: string; price: string; dietary: string[] } {
  // Format examples:
  // "Punjabi Samosa (V).......................$8.90"
  // "Tandoori Murga (Full / Half) (GF).......................$15.90/26.90"
  // "Butter Chicken (GF).....................$23.90"
  const cleaned = rawHeading.replace(/\s+/g, " ").trim();
  const priceMatch = cleaned.match(/\.{2,}\s*(\$?[\d./]+)$/) || cleaned.match(/(\$[\d./]+)$/);
  const price = priceMatch ? (priceMatch[1].startsWith("$") ? priceMatch[1] : `$${priceMatch[1]}`) : "";
  const withoutPrice = priceMatch
    ? cleaned.slice(0, priceMatch.index).replace(/\.+$/, "").trim()
    : cleaned;

  const dietary: string[] = [];
  const tagMatches = [...withoutPrice.matchAll(/\(([^)]+)\)/g)];
  for (const m of tagMatches) {
    const inner = m[1].toUpperCase();
    for (const token of inner.split(/[\s,/]+/)) {
      if (["V", "GF", "N", "VEGAN"].includes(token)) {
        dietary.push(token);
      }
    }
  }

  return { name: withoutPrice, price, dietary: [...new Set(dietary)] };
}

function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const SKIP_CATEGORIES = new Set(["our menu", "flavors that tell a story"]);

export function getMenuCategories(): MenuCategory[] {
  const html = fs.readFileSync(path.join(process.cwd(), "content", "pages", "html", "our-menu.html"), "utf8");
  const $ = cheerio.load(html);

  const categories: MenuCategory[] = [];
  let currentCategory: MenuCategory | null = null;

  // Walk every h2, h3, img, p inside main content sequentially
  const nodes = $("h2, h3, img, p").toArray();
  let pendingImg: { src: string; alt: string } | null = null;
  let lastItem: MenuItem | null = null;

  for (const node of nodes) {
    const tag = node.tagName.toLowerCase();
    const $node = $(node);

    if (tag === "h2") {
      const title = $node.text().replace(/\s+/g, " ").trim();
      if (!title || SKIP_CATEGORIES.has(title.toLowerCase())) {
        continue;
      }
      currentCategory = {
        id: slugify(title),
        title,
        items: [],
      };
      categories.push(currentCategory);
      pendingImg = null;
      lastItem = null;
    } else if (tag === "img") {
      const src = toLocalAsset($node.attr("src") || $node.attr("data-src") || "");
      const alt = ($node.attr("alt") || "").trim();
      if (src) pendingImg = { src, alt };
    } else if (tag === "h3" && currentCategory) {
      const raw = $node.text().replace(/\s+/g, " ").trim();
      if (!raw) continue;
      const { name, price, dietary } = parseDietaryAndName(raw);
      const item: MenuItem = {
        id: `${currentCategory.id}-${currentCategory.items.length + 1}`,
        name,
        price,
        description: "",
        dietary,
        image: pendingImg?.src || "",
        alt: pendingImg?.alt || name,
        category: currentCategory.title,
      };
      currentCategory.items.push(item);
      lastItem = item;
      pendingImg = null;
    } else if (tag === "p" && currentCategory) {
      const text = $node.text().replace(/\s+/g, " ").trim();
      if (!text) continue;
      // Check if it's a Deal block like "Veg meal box $15.99 ..."
      if (lastItem && !lastItem.description) {
        const strongPrice = text.match(/\$[\d.]+/);
        if (!lastItem.price && strongPrice) {
          lastItem.price = strongPrice[0];
        }
        lastItem.description = text;
      } else if (!lastItem && !currentCategory.subtitle && currentCategory.items.length === 0) {
        currentCategory.subtitle = text;
      }
    }
  }

  return categories.filter((c) => c.items.length > 0);
}
