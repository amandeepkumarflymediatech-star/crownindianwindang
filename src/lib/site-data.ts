import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import * as cheerio from "cheerio";

const ROOT = path.join(process.cwd(), "content");
export const SITE_URL = "https://crownindianwindang.com.au";
export const ORDER_ONLINE_URL = "https://crown-indian-windang.square.site/s/order";

export interface SeoEntry {
  route: string;
  url: string;
  type: "page" | "post" | "category" | "tag" | "archive";
  title: string;
  canonical: string | null;
  robots: string | null;
  description: string | null;
  openGraph: Record<string, string>;
  twitter: Record<string, string>;
  jsonLd: unknown[];
}

export interface PostSummary {
  id: number;
  slug: string;
  route: string;
  url: string;
  wpTitle: string;
  seoTitle: string;
  description: string | null;
  date: string;
  modified: string;
  categories: string[];
  featuredImage: string | null;
}

export interface PostDetail extends PostSummary {
  excerptHtml: string | null;
  excerptText: string | null;
  author: { id: number; name: string; slug: string } | null;
  categories: Array<{ id: number; name: string; slug: string }> & string[];
  tags: Array<{ id: number; name: string; slug: string }>;
  featuredImageObj?: {
    id: number;
    url: string;
    alt: string;
    width: number | null;
    height: number | null;
  } | null;
  seo: SeoEntry;
  content: {
    wpRenderedHtml: string;
    liveMainHtml: string;
    markdown: string;
    plainText: string;
  };
}

export interface TaxonomyItem {
  id: number;
  name: string;
  slug: string;
  description: string;
  count: number;
  route: string;
  url: string;
  seo: SeoEntry;
}

export interface FaqItem {
  question: string;
  answerHtml: string;
  answerText: string;
}

function readJson<T>(...segments: string[]): T {
  const filePath = path.join(ROOT, ...segments);
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as T;
}

export function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&#8217;/g, "’")
    .replace(/&#8216;/g, "‘")
    .replace(/&#8220;/g, "“")
    .replace(/&#8221;/g, "”")
    .replace(/&#8211;/g, "–")
    .replace(/&#8212;/g, "—")
    .replace(/&#038;/g, "&")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ");
}

export function toLocalAsset(rawUrl?: string | null): string {
  if (!rawUrl) return "";
  let url = rawUrl.trim();
  const spMatch = url.match(/^https?:\/\/spcdn\.shortpixel\.ai\/spio\/[^/]+\/(crownindianwindang\.com\.au\/.+)$/i);
  if (spMatch) {
    url = "https://" + spMatch[1];
  }
  if (url.startsWith(SITE_URL + "/wp-content/")) {
    return url.slice(SITE_URL.length);
  }
  if (url.startsWith("/wp-content/")) {
    return url;
  }
  return url;
}

export function rewriteHtmlContent(html: string): string {
  if (!html) return "";
  const $ = cheerio.load(html, null, false);

  $("img").each((_, el) => {
    const $el = $(el);
    const dataSrc = $el.attr("data-src") || $el.attr("data-lazy-src");
    const curSrc = $el.attr("src") || "";
    const chosen = dataSrc && (!curSrc || curSrc.startsWith("data:")) ? dataSrc : curSrc;
    if (chosen) {
      $el.attr("src", toLocalAsset(chosen));
    }
    $el.removeAttr("srcset data-srcset data-src data-lazy-src data-lazyloaded data-sizes fetchpriority decoding");
  });

  $("a[href]").each((_, el) => {
    const $el = $(el);
    const href = $el.attr("href") || "";
    if (href.startsWith(SITE_URL + "/wp-content/")) {
      $el.attr("href", href.slice(SITE_URL.length));
    } else if (href === SITE_URL || href === SITE_URL + "/") {
      $el.attr("href", "/");
    } else if (href.startsWith(SITE_URL + "/")) {
      $el.attr("href", href.slice(SITE_URL.length));
    }
  });

  // Remove WP/Elementor inline scripts if any
  $("script").remove();

  return $.html();
}

let cachedSeo: SeoEntry[] | null = null;
export function getSeoManifest(): SeoEntry[] {
  if (!cachedSeo) {
    cachedSeo = readJson<SeoEntry[]>("seo", "seo-manifest.json");
  }
  return cachedSeo;
}

interface CmsSeoOverride {
  route: string;
  title?: string;
  description?: string;
  canonical?: string;
  robots?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: "website" | "article";
  schemaJsonLd?: string;
}

function readCmsSeoOverride(route: string): CmsSeoOverride | undefined {
  try {
    const seoPath = path.join(ROOT, "cms", "seo.json");
    if (!fs.existsSync(seoPath)) return undefined;
    const map = JSON.parse(fs.readFileSync(seoPath, "utf8")) as Record<
      string,
      CmsSeoOverride
    >;
    const normalized = route === "/" ? "/" : route.endsWith("/") ? route : `${route}/`;
    return map[normalized];
  } catch {
    return undefined;
  }
}

export function getSeoForRoute(route: string): SeoEntry | undefined {
  const normalized = route === "/" ? "/" : route.endsWith("/") ? route : `${route}/`;
  return getSeoManifest().find((entry) => entry.route === normalized);
}

export function buildNextMetadata(
  route: string,
  cmsOverride?: { title?: string; description?: string; image?: string }
): Metadata {
  const seo = getSeoForRoute(route);
  const cmsSeo = readCmsSeoOverride(route);
  const normalizedRoute =
    route === "/" ? "/" : route.endsWith("/") ? route : `${route}/`;

  const title =
    cmsSeo?.title?.trim() ||
    cmsOverride?.title?.trim() ||
    seo?.title ||
    "Crown Indian Cuisine Windang";
  const description =
    cmsSeo?.description?.trim() ||
    cmsOverride?.description?.trim() ||
    seo?.description ||
    "Authentic Indian restaurant in Windang, Wollongong. Dine-in, takeaway, and catering at 4/239 Windang Road.";
  const canonical =
    cmsSeo?.canonical?.trim() ||
    seo?.canonical ||
    `${SITE_URL}${normalizedRoute}`;
  const robotsRaw = cmsSeo?.robots?.trim() || seo?.robots || "index, follow";
  const noindex = robotsRaw.includes("noindex");
  const nofollow = robotsRaw.includes("nofollow");

  const ogImageRaw =
    cmsSeo?.ogImage?.trim() ||
    cmsOverride?.image?.trim() ||
    seo?.openGraph?.["og:image"];
  const ogImages = ogImageRaw
    ? [{ url: toLocalAsset(ogImageRaw) || ogImageRaw }]
    : undefined;

  const resolvedOgTitle =
    cmsSeo?.ogTitle?.trim() ||
    cmsSeo?.title?.trim() ||
    cmsOverride?.title?.trim() ||
    seo?.openGraph?.["og:title"] ||
    title;
  const resolvedOgDescription =
    cmsSeo?.ogDescription?.trim() ||
    cmsSeo?.description?.trim() ||
    cmsOverride?.description?.trim() ||
    seo?.openGraph?.["og:description"] ||
    description;

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    robots: {
      index: !noindex,
      follow: !nofollow,
      googleBot: {
        index: !noindex,
        follow: !nofollow,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      title: resolvedOgTitle,
      description: resolvedOgDescription,
      url: seo?.openGraph?.["og:url"] || canonical,
      siteName: seo?.openGraph?.["og:site_name"] || "Crown Indian Cuisine Windang",
      locale: seo?.openGraph?.["og:locale"] || "en_US",
      type:
        cmsSeo?.ogType ||
        (seo?.openGraph?.["og:type"] as "website" | "article") ||
        "website",
      ...(ogImages ? { images: ogImages } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedOgTitle,
      description: resolvedOgDescription,
      ...(ogImages ? { images: ogImages.map((i) => i.url) } : {}),
    },
    icons: {
      icon: "/wp-content/uploads/2025/09/favnew.png",
      apple: "/wp-content/uploads/2025/09/favnew.png",
    },
  };
}

export function getJsonLdForRoute(route: string): unknown[] {
  const cmsSeo = readCmsSeoOverride(route);
  if (cmsSeo?.schemaJsonLd?.trim()) {
    try {
      const parsed = JSON.parse(cmsSeo.schemaJsonLd);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      // Fallback to manifest JSON-LD if custom schema is malformed
    }
  }
  return getSeoForRoute(route)?.jsonLd || [];
}

export function getAllPosts(): PostSummary[] {
  const posts = readJson<PostSummary[]>("posts", "index.json");
  return [...posts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getPostBySlug(slug: string) {
  const filePath = path.join(ROOT, "posts", `${slug}.json`);
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as {
    id: number;
    slug: string;
    route: string;
    url: string;
    date: string;
    modified: string;
    wpTitle: string;
    excerptHtml: string | null;
    excerptText: string | null;
    author: { id: number; name: string; slug: string } | null;
    categories: Array<{ id: number; name: string; slug: string }>;
    tags: Array<{ id: number; name: string; slug: string }>;
    featuredImage: {
      id: number;
      url: string;
      alt: string;
      width: number | null;
      height: number | null;
    } | null;
    seo: SeoEntry;
    content: {
      wpRenderedHtml: string;
      liveMainHtml: string;
      markdown: string;
      plainText: string;
    };
  };
}

export function getCategories(): TaxonomyItem[] {
  return readJson<TaxonomyItem[]>("taxonomies", "categories.json");
}

export function getTags(): TaxonomyItem[] {
  return readJson<TaxonomyItem[]>("taxonomies", "tags.json");
}

export function getPostsByCategorySlug(slug: string): PostSummary[] {
  return getAllPosts().filter((p) => p.categories.includes(slug));
}

export function getPostsByTagSlug(slug: string): PostSummary[] {
  return getAllPosts().filter((summary) => {
    const full = getPostBySlug(summary.slug);
    return full?.tags?.some((t) => t.slug === slug) ?? false;
  });
}

export function getPageJson(slug: string) {
  return readJson<{
    id: number;
    slug: string;
    route: string;
    url: string;
    seo: SeoEntry;
    content: { html: string; markdown: string; plainText: string };
    mediaUsed: Array<{ url: string; kind: string; alt?: string; width?: string; height?: string }>;
  }>("pages", `${slug}.json`);
}

export function extractFaqsFromPage(slug: string): FaqItem[] {
  const html = fs.readFileSync(path.join(ROOT, "pages", "html", `${slug}.html`), "utf8");
  const $ = cheerio.load(html);
  const faqs: FaqItem[] = [];

  $(".e-n-accordion-item").each((_, el) => {
    const $item = $(el);
    const question = $item.find(".e-n-accordion-item-title-text").first().text().replace(/\s+/g, " ").trim();
    const $clone = $item.clone();
    $clone.find("summary").remove();
    const answerHtml = rewriteHtmlContent($clone.html() || "").trim();
    const answerText = $clone.text().replace(/\s+/g, " ").trim();
    if (question && answerText) {
      faqs.push({ question, answerHtml, answerText });
    }
  });

  return faqs;
}
