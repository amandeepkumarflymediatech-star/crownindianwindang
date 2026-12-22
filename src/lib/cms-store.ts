import fs from "node:fs";
import path from "node:path";
import type {
  CmsInquiry,
  CmsMediaCard,
  CmsMenuCategory,
  CmsPageContent,
  CmsPost,
  CmsSeoRecord,
  CrawlerSettings,
  SiteSettings,
  TurnstileSettings,
} from "./cms-types";
import {
  SITE_URL,
  decodeHtmlEntities,
  extractFaqsFromPage,
  getAllPosts,
  getPageJson,
  getPostBySlug,
  getSeoForRoute,
  getSeoManifest,
  ORDER_ONLINE_URL,
  rewriteHtmlContent,
  toLocalAsset,
} from "./site-data";
import { getMenuCategories } from "./menu-data";
import { HERO_BANNERS, TESTIMONIALS } from "./home-data";

const CMS_DIR = path.join(process.cwd(), "content", "cms");

function ensureCmsDir() {
  if (!fs.existsSync(CMS_DIR)) {
    fs.mkdirSync(CMS_DIR, { recursive: true });
  }
}

function readCmsFile<T>(filename: string, seedFn: () => T): T {
  ensureCmsDir();
  const fullPath = path.join(CMS_DIR, filename);
  if (!fs.existsSync(fullPath)) {
    const initial = seedFn();
    fs.writeFileSync(fullPath, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  return JSON.parse(fs.readFileSync(fullPath, "utf8")) as T;
}

function writeCmsFile<T>(filename: string, data: T): void {
  ensureCmsDir();
  const fullPath = path.join(CMS_DIR, filename);
  fs.writeFileSync(fullPath, JSON.stringify(data, null, 2), "utf8");
}

export const DEFAULT_TURNSTILE_SETTINGS: TurnstileSettings = {
  enabled: false,
  siteKey: "",
  secretKey: "",
  theme: "auto",
};

export const DEFAULT_CRAWLER_SETTINGS: CrawlerSettings = {
  robotsAllow: ["/"],
  robotsDisallow: ["/admin/", "/api/"],
  robotsIncludeSitemap: true,
  sitemapIncludeCategories: true,
  sitemapIncludeTags: false,
  llmsSummary:
    "Crown Indian Cuisine Windang is an authentic Indian restaurant in Windang, Wollongong, NSW offering dine-in, takeaway, online ordering, and event catering.",
  llmsExtraNotes:
    "Vegetarian (V), Gluten Free (GF), and Nut (N) dietary tags are clearly marked across the menu. Spice levels can be customized.",
};

function seedSiteSettings(): SiteSettings {
  return {
    brandName: "Crown Indian Cuisine Windang",
    tagline: "Authentic Indian Dining & Takeaway in Windang, Wollongong",
    phone: "0242183242",
    email: "crownindianwindang@gmail.com",
    address: "4/239 Windang Road, Windang NSW 2528",
    orderOnlineUrl: ORDER_ONLINE_URL,
    googleMapEmbedUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3128.4753935562176!2d150.8691403!3d-34.5326605!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6b1317404720077f%3A0xeff31e1ab4a6f830!2sCrown%20Indian%20Windang!5e1!3m2!1sen!2sin!4v1796358549514!5m2!1sen!2sin",
    logoDark: "/wp-content/uploads/2025/09/crom.png",
    logoLight: "/wp-content/uploads/2025/09/whislod.png",
    favicon: "/wp-content/uploads/2025/09/favnew.png",
    hours: {
      dailySummary: "Monday to Sunday: 4:00 PM – 9:00 PM",
      lunchHours: "11:30 AM – 3:00 PM (Fri–Sun 12:00 PM – 2:30 PM)",
      dinnerHours: "4:00 PM – 9:30 PM",
      weekly: [
        { day: "Monday", hours: "4:00 PM – 9:00 PM" },
        { day: "Tuesday", hours: "4:00 PM – 9:00 PM" },
        { day: "Wednesday", hours: "4:00 PM – 9:00 PM" },
        { day: "Thursday", hours: "4:00 PM – 9:00 PM" },
        { day: "Friday", hours: "12:00 PM – 2:30 PM, 4:00 PM – 9:30 PM" },
        { day: "Saturday", hours: "12:00 PM – 2:30 PM, 4:00 PM – 9:30 PM" },
        { day: "Sunday", hours: "12:00 PM – 2:30 PM, 4:00 PM – 9:30 PM" },
      ],
    },
    socials: {
      facebook: "https://www.facebook.com/crownindianwindang",
      instagram: "https://www.instagram.com/crownindianwindang/",
      twitter: "https://x.com/CrownWindang",
      pinterest: "https://in.pinterest.com/crownindian/",
      youtube: "https://www.youtube.com/@CrownIndianWindang",
    },
    navigation: [
      { id: "home", label: "Home", href: "/", icon: "home", showInSidebar: true, showInHeader: true },
      { id: "menu", label: "Our Menu", href: "/our-menu/", icon: "utensils", showInSidebar: true, showInHeader: true },
      { id: "offer", label: "Offers", href: "/offer/", icon: "sparkles", showInSidebar: true, showInHeader: true },
      { id: "catering", label: "Catering", href: "/catering/", icon: "chef", showInSidebar: true, showInHeader: true },
      { id: "gallery", label: "Gallery", href: "/gallery/", icon: "images", showInSidebar: true, showInHeader: true },
      { id: "blog", label: "Blog", href: "/blog/", icon: "book", showInSidebar: true, showInHeader: true },
      { id: "about", label: "About Us", href: "/about-us/", icon: "info", showInSidebar: true, showInHeader: true },
      { id: "book", label: "Book A Table", href: "/book-a-table/", icon: "calendar", showInSidebar: true, showInHeader: true },
      { id: "contact", label: "Contact Us", href: "/contact-us/", icon: "phone", showInSidebar: true, showInHeader: true },
    ],
    sidebar: {
      promoBadge: "Everyday Value",
      promoTitle: "Meal Boxes From $15.99",
      promoText: "Fresh curries, basmati rice, and tandoori naan prepared daily in Windang.",
      promoCtaLabel: "Explore Offers",
      promoCtaHref: "/offer/",
      showHoursWidget: true,
      showContactWidget: true,
    },
    footer: {
      aboutText:
        "Crown Indian Cuisine – Serving authentic Indian food with love in Windang, Wollongong. Join us today and experience the true taste of India, close to home.",
      copyright: "Copyright © 2025 Crown Indian Cuisine. All rights reserved.",
    },
    crawlers: DEFAULT_CRAWLER_SETTINGS,
    turnstile: DEFAULT_TURNSTILE_SETTINGS,
  };
}

function seedMenu(): { categories: CmsMenuCategory[] } {
  const cats = getMenuCategories();
  const featuredNames = new Set([
    "punjabi samosa",
    "gadbad bhajiya",
    "butter chicken",
    "paneer butter masala",
    "tandoori chicken tikka",
    "lamb seekh kebab",
    "dal makhani",
    "garlic naan",
  ]);
  return {
    categories: cats.map((c) => ({
      ...c,
      items: c.items.map((item) => ({
        ...item,
        featured: featuredNames.has(
          item.name.toLowerCase().replace(/\([^)]*\)/g, "").trim()
        ),
      })),
    })),
  };
}

function seedPages(): Record<string, CmsPageContent> {
  const homeSeo = getSeoForRoute("/");
  const aboutSeo = getSeoForRoute("/about-us/");
  const menuSeo = getSeoForRoute("/our-menu/");
  const offerSeo = getSeoForRoute("/offer/");
  const cateringSeo = getSeoForRoute("/catering/");
  const blogSeo = getSeoForRoute("/blog/");
  const bookSeo = getSeoForRoute("/book-a-table/");
  const gallerySeo = getSeoForRoute("/gallery/");
  const contactSeo = getSeoForRoute("/contact-us/");

  const homeFaqs = extractFaqsFromPage("home").map((f) => ({
    question: f.question,
    answer: f.answerText,
  }));
  const cateringFaqs = extractFaqsFromPage("catering").map((f) => ({
    question: f.question,
    answer: f.answerText,
  }));

  return {
    home: {
      slug: "home",
      route: "/",
      badge: "Crown Indian Cuisine • Windang, Wollongong",
      heading: "Best Indian Restaurant in Windang, Wollongong",
      subheading:
        "If you are looking to experience the best Indian food in Wollongong while respecting traditional Indian preparation techniques, Crown Indian Cuisine is the way to go!",
      seoTitle: homeSeo?.title || "Best Indian Restaurant in Windang | Indian Food Sydney - Crown Indian Cuisine Windang",
      seoDescription:
        homeSeo?.description ||
        "Book your table at Crown Indian Cuisine, if you're looking for the best Indian restaurant in Windang. Call now!",
      heroBanners: HERO_BANNERS,
      sections: [
        {
          id: "refined-dining",
          heading: "Experience Refined Indian Dining",
          body: "Crown Indian Cuisine thoroughly refines Indian dining in an essential manner. From celebrating the culture to empowering every Indian living Down Under with a taste of Indian cuisine, Crown Indian Cuisine stands at the forefront of redefining the meals.",
        },
        {
          id: "why-choose-us",
          heading: "Why Choose Us",
          body: "Crown Indian Cuisine thoroughly offers a variety of options to all our patrons. From delectable North Indian meals to making certain that you are able to relish the flavours of South India, everything is available through our restaurant. Our team of expert chefs makes certain that you are able to relish each and every dish available through our menu in an extensive manner.",
        },
        {
          id: "wollongong-perfection",
          heading: "Indian Cuisine Made Perfect in Wollongong!",
          body: "Being able to find truly authentic Indian meals can be difficult, especially since most restaurants claim that they can offer them. At Crown Indian Cuisine, you do not have to try your luck, for we are known to have and serve delicious meals with cohesive flavours to all our customers.",
        },
        {
          id: "dine-in-takeaway",
          heading: "Refined Dining or Comfort of Home",
          body: "Whether you want to dine in or enjoy your meals from the comfort of your home, there is no need to worry! At Crown Indian Cuisine, you can relish the flavours of your favourite dishes by either dining in or ordering your meal for takeaway – the choice is simply yours.",
        },
      ],
      testimonials: TESTIMONIALS,
      faqs: homeFaqs,
    },
    "about-us": {
      slug: "about-us",
      route: "/about-us/",
      badge: "",
      heading: "About Us",
      subheading: "",
      seoTitle: aboutSeo?.title || "Best Indian Restaurant in Sydney | Indian Food NSW- Crown Indian Cuisine Windang",
      seoDescription:
        aboutSeo?.description ||
        "Find the best Indian restaurant in Sydney, where Crown Indian Cuisine provides the traditional Indian food. Call now to book your table.",
      sections: [
        {
          id: "story-1",
          heading: "Savoring the Flavours, Bringing Contentment",
          body: "At Crown Indian Cuisine, we ensure that you experience the true flavours of authentic spices that satiate your taste buds. We make sure that each dish contains the delectable taste that not only satisfies your hunger but also meets your cravings. Our skilled chefs put in every little effort to make certain that all your cravings get fulfilled here by consuming palatable dishes that are prepared with the inclusion of fresh ingredients. Our goal is to meet your cravings in a satisfactory manner through our delicious and appetising dishes. With such a clear goal, we ensure that you leave our table with happiness and contentment on your face.",
        },
        {
          id: "story-2",
          heading: "About Us",
          body: "At Crown Indian Cuisine, you are warmly welcome to taste the scrumptious food items, which can enhance your mood. The addition of traditional spices in Indian food in NSW makes you feel like you are on cloud nine. Each food item contains a heavenly taste that ultimately contributes to your great and unforgettable dining experience with your loved ones.\n\nIndian food contains the true essence of cultural importance, which is reflected in each food item. Moreover, the tangy and spicy flavour of Indian spices is the real show stopper, which can satiate your taste buds in a thorough manner. We serve the true Indian flavours on your table based on your preferences. Samosa chat, aloo chat, and chicken seekh pao are all served with the inclusion of true Indian spices, adding to your special and memorable meal.\n\nAt Crown Indian Cuisine, we understand individual taste preferences, so we delve into creating each dish accordingly. Our chefs indulge in the practice of creating each food item creatively in order to meet the demands and tastes of customers. Along with this, we also follow the strict rules regarding the preparation of each food item, as customers’ hygiene is the first priority for us. Considering this, we ensure that each food item is being prepared under proper hygiene so that customers can relish having their favourite Indian food item.\n\nWe offer an array of options while serving Indian food on your table at a budget-friendly cost.",
        },
        {
          id: "story-3",
          heading: "Hand-pick the best ethnic Indian dishes",
          body: "Each food item contains the real taste of Indian spices, which can make your culinary experience ten times better. Feel the taste of different Indian dishes at the best Indian restaurant in Sydney and please your tongue.",
        },
      ],
    },
    "our-menu": {
      slug: "our-menu",
      route: "/our-menu/",
      badge: "Flavors That Tell a Story",
      heading: "Our Menu",
      subheading:
        "From crispy samosas and street chaat to smoky tandoor specialties, slow-simmered curries, biryanis, and warm naan breads.",
      seoTitle: menuSeo?.title || "Our Menu - Crown Indian Cuisine Windang",
      seoDescription:
        menuSeo?.description ||
        "Explore the full menu at Crown Indian Cuisine Windang: value meal boxes, tandoori appetizers, street chaat, curries, biryani, naan, desserts, and takeaway banquets.",
      sections: [],
    },
    offer: {
      slug: "offer",
      route: "/offer/",
      badge: "",
      heading: "Offer",
      subheading: "",
      seoTitle: offerSeo?.title || "Offer - Crown Indian Cuisine Windang",
      seoDescription:
        offerSeo?.description ||
        "View the latest meal deals, takeaway specials, and dining offers from Crown Indian Cuisine Windang.",
      sections: [],
    },
    catering: {
      slug: "catering",
      route: "/catering/",
      badge: "Weddings • Receptions • Corporate Events",
      heading: "Indian Catering Services",
      subheading: "Relish Indian Flavours at Your Event with Crown Indian Cuisine!",
      seoTitle:
        cateringSeo?.title ||
        "Best Indian Catering in Windang | Indian Caterers Sydney - Crown Indian Cuisine Windang",
      seoDescription:
        cateringSeo?.description ||
        "Explore Indian catering in Windang with Crown Indian Cuisine. Delight your guests with authentic and delicious Indian dishes.",
      sections: [
        {
          id: "catering-intro",
          heading: "Relish Indian Flavours at Your Event with Crown Indian Cuisine!",
          body: "As one of the leading providers of Indian catering in Windang, we offer delicious, cohesive, and satisfying preparations for weddings, receptions, birthdays, and corporate events. From Butter Chicken to specialised Indian breads, we tailor every menu to your guests.",
        },
      ],
      benefits: [
        "Delicious menu options that can be relished by many",
        "A cohesive catering plan that will wow your guests",
        "Nutritious and enriching meals enjoyed by all age groups",
        "Fresh and balanced flavours prepared daily",
        "Experienced chefs preparing your catering",
      ],
      faqs: cateringFaqs,
    },
    "book-a-table": {
      slug: "book-a-table",
      route: "/book-a-table/",
      badge: "Reservations",
      heading: "Book A Table",
      subheading: "Plan your visit — secure your table now.",
      seoTitle: bookSeo?.title || "Book A Table - Crown Indian Cuisine Windang",
      seoDescription:
        bookSeo?.description ||
        "Reserve your table at Crown Indian Cuisine in Windang, NSW. Plan your visit for authentic Indian lunch or dinner.",
      sections: [],
    },
    gallery: {
      slug: "gallery",
      route: "/gallery/",
      badge: "Inside Crown Indian Cuisine",
      heading: "Gallery",
      subheading: "A glimpse into our restaurant, dishes, and warm hospitality in Windang.",
      seoTitle: gallerySeo?.title || "Gallery - Crown Indian Cuisine Windang",
      seoDescription:
        gallerySeo?.description ||
        "Browse photos of authentic Indian dishes, dining ambiance, and celebrations at Crown Indian Cuisine Windang.",
      sections: [],
    },
    "contact-us": {
      slug: "contact-us",
      route: "/contact-us/",
      badge: "Get In Touch",
      heading: "Contact Us",
      subheading:
        "We welcome dine-in guests, takeaway orders, and catering inquiries in Windang and Wollongong.",
      seoTitle: contactSeo?.title || "Contact Us - Crown Indian Cuisine Windang",
      seoDescription:
        contactSeo?.description ||
        "Contact Crown Indian Cuisine Windang at 4/239 Windang Road, Windang. Call 0242183242 or email crownindianwindang@gmail.com.",
      sections: [],
    },
    blog: {
      slug: "blog",
      route: "/blog/",
      badge: "Culinary Journal & Guides",
      heading: "Blog",
      subheading:
        "Explore authentic Indian recipes, regional dishes, dining tips, and catering guides from Crown Indian Cuisine Windang.",
      seoTitle: blogSeo?.title || "Blog - Crown Indian Cuisine Windang",
      seoDescription:
        blogSeo?.description ||
        "Read stories, regional Indian dish guides, spice tips, and catering insights from Crown Indian Cuisine Windang.",
      sections: [],
    },
  };
}

function seedMedia(): { offers: CmsMediaCard[]; gallery: CmsMediaCard[] } {
  const offerPage = getPageJson("offer");
  const galleryPage = getPageJson("gallery");

  const offers: CmsMediaCard[] = offerPage.mediaUsed
    .filter((m) => m.kind === "linked-media")
    .map((m, idx) => ({
      id: `offer-${idx + 1}`,
      title: `Special Offer ${idx + 1}`,
      image: toLocalAsset(m.url),
      alt: m.alt || `Crown Indian Cuisine Windang Special Offer ${idx + 1}`,
      active: true,
    }));

  const gallery: CmsMediaCard[] = galleryPage.mediaUsed
    .filter((m) => m.kind === "linked-media")
    .map((m, idx) => ({
      id: `gallery-${idx + 1}`,
      title: `Crown Dining Photo ${idx + 1}`,
      image: toLocalAsset(m.url),
      alt: m.alt || `Crown Indian Cuisine Windang Gallery Photo ${idx + 1}`,
    }));

  return { offers, gallery };
}

function seedPosts(): CmsPost[] {
  const summaries = getAllPosts();
  return summaries.map((s) => {
    const full = getPostBySlug(s.slug);
    return {
      id: s.id,
      slug: s.slug,
      title: decodeHtmlEntities(full?.wpTitle || s.wpTitle || s.seoTitle),
      seoTitle: full?.seo?.title || s.seoTitle,
      description: full?.seo?.description || s.description || "",
      date: s.date,
      modified: s.modified,
      categories: full?.categories?.map((c) => c.slug) || s.categories,
      tags: full?.tags?.map((t) => t.slug) || [],
      featuredImage: toLocalAsset(full?.featuredImage?.url || s.featuredImage),
      featuredImageAlt: full?.featuredImage?.alt || decodeHtmlEntities(s.wpTitle),
      excerpt: full?.excerptText || s.description || "",
      contentHtml: rewriteHtmlContent(full?.content?.wpRenderedHtml || full?.content?.liveMainHtml || ""),
      published: true,
    };
  });
}

// Core App Router page slugs that cannot be deleted or shadowed
export const CORE_PAGE_SLUGS = new Set([
  "home",
  "about-us",
  "our-menu",
  "offer",
  "catering",
  "book-a-table",
  "gallery",
  "contact-us",
  "blog",
]);

export const RESERVED_ROUTE_SLUGS = new Set([
  "admin",
  "api",
  "category",
  "tag",
  "sitemap.xml",
  "robots.txt",
  "llms.txt",
  "llms.text",
  "_next",
  "order-online",
  ...CORE_PAGE_SLUGS,
]);

// Public / Admin Read & Write API
export function getCmsSiteSettings(): SiteSettings {
  const settings = readCmsFile("site.json", seedSiteSettings);
  return {
    ...settings,
    crawlers: {
      ...DEFAULT_CRAWLER_SETTINGS,
      ...(settings.crawlers || {}),
    },
    turnstile: {
      ...DEFAULT_TURNSTILE_SETTINGS,
      ...(settings.turnstile || {}),
    },
  };
}

export function saveCmsSiteSettings(data: SiteSettings): void {
  writeCmsFile("site.json", data);
}

export function getCmsMenu(): { categories: CmsMenuCategory[] } {
  return readCmsFile("menu.json", seedMenu);
}

export function saveCmsMenu(data: { categories: CmsMenuCategory[] }): void {
  writeCmsFile("menu.json", data);
}

export function getCmsPages(): Record<string, CmsPageContent> {
  return readCmsFile("pages.json", seedPages);
}

export function findCmsPageBySlug(slug: string): CmsPageContent | null {
  const pages = getCmsPages();
  return pages[slug] || null;
}

export function getCmsPage(slug: string): CmsPageContent {
  const pages = getCmsPages();
  return pages[slug] || Object.values(pages)[0];
}

export function saveCmsPages(data: Record<string, CmsPageContent>): void {
  writeCmsFile("pages.json", data);
}

export function getCmsMedia(): { offers: CmsMediaCard[]; gallery: CmsMediaCard[] } {
  return readCmsFile("media.json", seedMedia);
}

export function saveCmsMedia(data: { offers: CmsMediaCard[]; gallery: CmsMediaCard[] }): void {
  writeCmsFile("media.json", data);
}

export function getCmsPosts(includeDrafts = false): CmsPost[] {
  const posts = readCmsFile("posts.json", seedPosts);
  const filtered = includeDrafts ? posts : posts.filter((p) => p.published);
  return [...filtered].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getCmsPostBySlug(slug: string, includeDrafts = false): CmsPost | null {
  const posts = getCmsPosts(includeDrafts);
  return posts.find((p) => p.slug === slug) || null;
}

export function saveCmsPosts(posts: CmsPost[]): void {
  writeCmsFile("posts.json", posts);
}

export function getCmsInquiries(): CmsInquiry[] {
  return readCmsFile("inquiries.json", () => []);
}

export function addCmsInquiry(
  payload: Omit<CmsInquiry, "id" | "status" | "createdAt">
): CmsInquiry {
  const list = getCmsInquiries();
  const entry: CmsInquiry = {
    ...payload,
    id: `inq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    status: "new",
    createdAt: new Date().toISOString(),
  };
  list.unshift(entry);
  writeCmsFile("inquiries.json", list);
  return entry;
}

export function saveCmsInquiries(list: CmsInquiry[]): void {
  writeCmsFile("inquiries.json", list);
}

export function normalizeCmsRoute(route: string): string {
  const trimmed = route.trim();
  if (!trimmed || trimmed === "/") return "/";
  const cleaned = trimmed.replace(/^\/+|\/+$/g, "");
  return cleaned ? `/${cleaned}/` : "/";
}

function seedSeoMap(): Record<string, CmsSeoRecord> {
  const manifest = getSeoManifest();
  const map: Record<string, CmsSeoRecord> = {};

  for (const entry of manifest) {
    const r = normalizeCmsRoute(entry.route);
    const type: CmsSeoRecord["type"] =
      entry.type === "archive" ? "custom" : entry.type;
    map[r] = {
      route: r,
      type,
      title: entry.title || "Crown Indian Cuisine Windang",
      description: entry.description || "",
      canonical: entry.canonical || `${SITE_URL}${r}`,
      robots:
        entry.robots ||
        "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      ogTitle: entry.openGraph?.["og:title"] || entry.title || "",
      ogDescription: entry.openGraph?.["og:description"] || entry.description || "",
      ogImage: toLocalAsset(entry.openGraph?.["og:image"]) || "",
      ogType: entry.openGraph?.["og:type"] === "article" ? "article" : "website",
      schemaJsonLd: entry.jsonLd?.length ? JSON.stringify(entry.jsonLd, null, 2) : "",
    };
  }

  // Ensure any CMS pages & posts are represented even if not in initial static manifest
  for (const page of Object.values(getCmsPages())) {
    const r = normalizeCmsRoute(page.route);
    if (!map[r]) {
      map[r] = {
        route: r,
        type: "page",
        title: page.seoTitle || page.heading,
        description: page.seoDescription || page.subheading || "",
        canonical: `${SITE_URL}${r}`,
        robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
        ogTitle: page.seoTitle || page.heading,
        ogDescription: page.seoDescription || page.subheading || "",
        ogImage: page.heroImage || "",
        ogType: "website",
        schemaJsonLd: "",
      };
    }
  }

  for (const post of getCmsPosts(true)) {
    const r = normalizeCmsRoute(`/${post.slug}/`);
    if (!map[r]) {
      map[r] = {
        route: r,
        type: "post",
        title: post.seoTitle || post.title,
        description: post.description || post.excerpt || "",
        canonical: `${SITE_URL}${r}`,
        robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
        ogTitle: post.seoTitle || post.title,
        ogDescription: post.description || post.excerpt || "",
        ogImage: post.featuredImage || "",
        ogType: "article",
        schemaJsonLd: "",
      };
    }
  }

  return map;
}

export function getCmsSeoMap(): Record<string, CmsSeoRecord> {
  return readCmsFile("seo.json", seedSeoMap);
}

export function saveCmsSeoMap(data: Record<string, CmsSeoRecord>): void {
  writeCmsFile("seo.json", data);
}

export function upsertCmsSeoRecord(
  record: Partial<CmsSeoRecord> & { route: string }
): CmsSeoRecord {
  const map = getCmsSeoMap();
  const route = normalizeCmsRoute(record.route);
  const existing = map[route];
  const next: CmsSeoRecord = {
    route,
    type: record.type || existing?.type || "custom",
    title: record.title ?? existing?.title ?? "Crown Indian Cuisine Windang",
    description: record.description ?? existing?.description ?? "",
    canonical: record.canonical?.trim() || existing?.canonical || `${SITE_URL}${route}`,
    robots:
      record.robots?.trim() ||
      existing?.robots ||
      "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    ogTitle: record.ogTitle ?? existing?.ogTitle ?? record.title ?? existing?.title ?? "",
    ogDescription:
      record.ogDescription ??
      existing?.ogDescription ??
      record.description ??
      existing?.description ??
      "",
    ogImage: record.ogImage ?? existing?.ogImage ?? "",
    ogType: record.ogType || existing?.ogType || (record.type === "post" ? "article" : "website"),
    schemaJsonLd: record.schemaJsonLd ?? existing?.schemaJsonLd ?? "",
    updatedAt: new Date().toISOString(),
  };
  map[route] = next;
  saveCmsSeoMap(map);
  return next;
}

export function deleteCmsSeoRecord(route: string): void {
  const map = getCmsSeoMap();
  const normalized = normalizeCmsRoute(route);
  if (map[normalized]) {
    delete map[normalized];
    saveCmsSeoMap(map);
  }
}
