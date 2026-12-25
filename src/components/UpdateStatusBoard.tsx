"use client";

import { useState } from "react";
import { CheckCircle2, Clock3, Search, ShieldCheck } from "lucide-react";

export interface AuditPointerItem {
  id: string;
  title: string;
  status: "done" | "pending";
  section:
    | "Technical & Security"
    | "SEO & Local Search"
    | "Booking, Mobile & UX"
    | "Hours, Prices & Offers"
    | "Content & Menu Copy"
    | "CMS & Platform";
  detail: string;
  location?: string;
}

const AUDIT_ITEMS: AuditPointerItem[] = [
  // CMS & Platform (Done)
  {
    id: "nextjs-migration",
    title: "Next.js 15 App Router Migration + Full Content Parity",
    status: "done",
    section: "CMS & Platform",
    detail:
      "Migrated all 9 core pages, 52 blog articles, 69 SEO routes, menu categories, offers, and local media assets from WordPress to Next.js without third-party ShortPixel dependencies.",
    location: "src/app + content/",
  },
  {
    id: "mysql-admin",
    title: "MySQL Database + Responsive /admin CMS & SweetAlert2",
    status: "done",
    section: "CMS & Platform",
    detail:
      "Added MySQL persistence with JSON fallback, responsive /admin dashboard (10 items/page pagination), CKEditor 5 for blogs, local image/OG uploads, auto-slug generation, published/updated dates, and SweetAlert2 CRUD popups.",
    location: "src/components/admin + src/lib/mysql.ts",
  },
  {
    id: "turnstile-mailer",
    title: "Cloudflare Turnstile CAPTCHA + Nodemailer SMTP Delivery",
    status: "done",
    section: "CMS & Platform",
    detail:
      "Secured Book A Table, Catering, and Contact Us forms with Cloudflare Turnstile verification, MySQL + /admin inquiry logging, and Nodemailer staff/customer emails.",
    location: "src/app/api/inquiry + src/lib/mailer.ts",
  },

  // Technical & Security
  {
    id: "security-headers",
    title: "Security Headers (HSTS, CSP, X-Frame-Options, X-Content-Type-Options)",
    status: "done",
    section: "Technical & Security",
    detail:
      "Configured Strict-Transport-Security, Content-Security-Policy, Referrer-Policy, Permissions-Policy, X-Content-Type-Options, and disabled X-Powered-By.",
    location: "next.config.ts",
  },
  {
    id: "asset-caching",
    title: "30-Day Browser & CDN Caching on /wp-content Media",
    status: "done",
    section: "Technical & Security",
    detail:
      "Configured Cache-Control: public, max-age=2592000, stale-while-revalidate=86400 for local media under /wp-content/, keeping /admin/ and /api/ non-cacheable.",
    location: "next.config.ts",
  },
  {
    id: "video-optimization",
    title: "Defer 3.8 MB Auto-Playing Homepage Video Behind Click-to-Play",
    status: "done",
    section: "Technical & Security",
    detail:
      "Replaced eager 3.8 MB <video autoPlay> on / with HomeVideoCard: renders a lightweight chef photo with Watch Kitchen Highlight button so video loads on demand.",
    location: "src/components/HomeVideoCard.tsx",
  },
  {
    id: "html-page-caching",
    title: "Public SSR HTML Caching (Replace no-store with CDN / Browser Cache-Control)",
    status: "done",
    section: "Technical & Security",
    detail:
      "Configured Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600 across public HTML routes in next.config.ts while keeping /admin/, /api/, and XML sitemaps non-cacheable.",
    location: "next.config.ts",
  },
  {
    id: "image-webp-avif",
    title: "Optimize Heavy JPEGs/PNGs with Sharp + Next Image AVIF/WebP Delivery",
    status: "done",
    section: "Technical & Security",
    detail:
      "Installed sharp, compressed oversized uploads under public/wp-content/uploads/, enabled AVIF/WebP in next.config.ts, and switched public site images to SmartImage (next/image).",
    location: "next.config.ts + src/components/SmartImage.tsx",
  },

  // SEO & Local Search
  {
    id: "restaurant-schema",
    title: "Dynamic @type: Restaurant Structured Data (JSON-LD)",
    status: "done",
    section: "SEO & Local Search",
    detail:
      "Injected dynamic Restaurant JSON-LD in <head> with PostalAddress, GeoCoordinates, telephone, email, servesCuisine, openingHoursSpecification, acceptsReservations, hasMenu, and social profiles.",
    location: "src/lib/cms-store.ts + src/app/layout.tsx",
  },
  {
    id: "partitioned-sitemaps",
    title: "Dynamic Partitioned XML Sitemaps, robots.txt & .env Base URL",
    status: "done",
    section: "SEO & Local Search",
    detail:
      "Implemented /sitemap_index.xml, /post-sitemap.xml, /page-sitemap.xml, /category-sitemap.xml, /tag-sitemap.xml, /sitemap.xsl, /robots.txt, and /llms.txt controlled by SITE_URL in .env.",
    location: "src/lib/sitemaps.ts",
  },
  {
    id: "dynamic-faq-schema",
    title: "Dynamic Per-Page FAQs + <head> FAQPage JSON-LD Schema",
    status: "done",
    section: "SEO & Local Search",
    detail:
      "Each page renders CMS-managed FAQs and automatically injects clean FAQPage schema into document <head>.",
    location: "src/components/DynamicPageFaqSection.tsx",
  },
  {
    id: "uncategorized-noindex",
    title: "Set Thin /category/uncategorized/ Archive to noindex & Exclude from Sitemap",
    status: "done",
    section: "SEO & Local Search",
    detail:
      "Marked /category/uncategorized/ as noindex, follow and excluded it from /category-sitemap.xml.",
    location: "src/lib/sitemaps.ts + category/[slug]",
  },
  {
    id: "seo-windang-titles",
    title: "Replace 'Sydney' & Fix 'Carerting' Typo in Page SEO Titles/Descriptions",
    status: "done",
    section: "SEO & Local Search",
    detail:
      "Replaced 'Sydney' with Windang & Illawarra suburbs (Warilla, Lake Illawarra, Port Kembla, Shellharbour), fixed 'Carerting' -> 'Catering', and aligned meta titles/descriptions across all core routes.",
    location: "content/cms/seo.json + cms-store.ts",
  },
  {
    id: "seo-title-lengths",
    title: "Shorten All 49 Oversized SEO Titles (<=60 chars) & Fill Missing Descriptions",
    status: "done",
    section: "SEO & Local Search",
    detail:
      "Normalized all 69 routes so 0 titles exceed 60 characters and 0 descriptions exceed 155 characters or remain blank.",
    location: "content/cms/seo.json + posts.json",
  },
  {
    id: "internal-links-audit",
    title: "Strengthen Internal Linking Across All 52 Blog Articles",
    status: "done",
    section: "SEO & Local Search",
    detail:
      "Added core Menu/Offers/Booking/Catering cross-links and circular 6-article related links on blog pages so older articles receive evenly distributed internal links.",
    location: "src/app/[slug]/page.tsx",
  },

  // Booking, Mobile & UX
  {
    id: "responsive-layout",
    title: "Responsive Header, Elementor Mobile Menu, iPad & Desktop Layout",
    status: "done",
    section: "Booking, Mobile & UX",
    detail:
      "Aligned desktop & iPad breakpoints (1025px), centered white dropdown mobile menu matching live site, responsive 2x2 iPad & 4-column desktop footer, and removed bottom mobile sticky bar.",
    location: "SiteShell.tsx + Footer.tsx",
  },
  {
    id: "hero-banner-clickable",
    title: "Clickable 20% Takeaway Hero Banner & Mobile Hero Alignment",
    status: "done",
    section: "Booking, Mobile & UX",
    detail:
      "Wrapped the homepage 20% takeaway banner in a direct Order Online link and removed the old disabled November mobile poster.",
    location: "src/app/page.tsx",
  },
  {
    id: "booking-fields",
    title: "Structured Party Size, Preferred Time & Confirmation Notice on Booking Form",
    status: "done",
    section: "Booking, Mobile & UX",
    detail:
      "Added Preferred Time and Number of Guests selectors to Book A Table, guest count to Catering, confirmation SLA text, and tappable tel:0242183242 link on Turnstile fallback.",
    location: "InquiryForm.tsx + /api/inquiry",
  },
  {
    id: "button-contrast-icons",
    title: "WCAG Button Contrast on #FF9C00 + Proper Instagram SVG Icon",
    status: "done",
    section: "Booking, Mobile & UX",
    detail:
      "Switched white text on orange #FF9C00 buttons to dark forest #1A2D1F text and replaced the 'in' badge with Facebook, Instagram, and YouTube SVG icons.",
    location: "Footer.tsx + HomeShowcase.tsx",
  },
  {
    id: "mobile-sticky-cta",
    title: "First-Screen Mobile Order / Call / Book Quick Action Buttons",
    status: "done",
    section: "Booking, Mobile & UX",
    detail:
      "Added a clean first-screen mobile action strip (Order Online | Call Now | Book Table) directly below the 20% takeaway banner while preserving the clean footer.",
    location: "src/app/page.tsx",
  },
  {
    id: "seasonal-christmas-cleanup",
    title: "Compact Mobile Tree Sizing + Idle-Deferred Snowfall (0ms TBT) + Toggle in Admin",
    status: "done",
    section: "Booking, Mobile & UX",
    detail:
      "Resized mobile corner tree cleanly so it avoids overlapping content, throttled/deferred canvas snowfall for PageSpeed Insights, and kept a global toggle in /admin.",
    location: "ChristmasEffect.tsx + globals.css",
  },

  // Hours, Prices & Offers
  {
    id: "single-opening-hours",
    title: "Publish One Consistent Set of Opening Hours Everywhere",
    status: "done",
    section: "Hours, Prices & Offers",
    detail:
      "Unified Mon–Thu 4–9 PM and Fri–Sun 12–2:30 PM & 4–9:30 PM dynamically from site.json across Header top bar, Homepage Open Hours, Footer Timings, and Restaurant JSON-LD schema.",
    location: "SiteShell + Footer + page.tsx + site.json",
  },
  {
    id: "price-consistency",
    title: "Align Homepage Dish Prices with Menu + Disclose 20% Takeaway Offer Terms",
    status: "done",
    section: "Hours, Prices & Offers",
    detail:
      "Updated homepage dish cards to match full menu prices ($8.90 Punjabi Samosa, $37.90 Mix Platter, etc.), added clear 20% takeaway discount disclosure, and honoured Couple Party at $44.90.",
    location: "home-data.ts + page.tsx + offer/page.tsx",
  },
  {
    id: "offers-html-cards",
    title: "Add Searchable HTML Titles, Prices & Order Buttons on /offer/ Cards",
    status: "done",
    section: "Hours, Prices & Offers",
    detail:
      "/offer/ now displays descriptive alt text, HTML titles, pricing/terms (correcting Couple Party to $44.90), and Order Online / Book Dine-In buttons under every deal.",
    location: "src/app/offer/page.tsx + media.json",
  },
  {
    id: "domain-email",
    title: "Optional Domain Mailbox Setup (e.g. bookings@crownindianwindang.com.au)",
    status: "pending",
    section: "Hours, Prices & Offers",
    detail:
      "Currently uses crownindianwindang@gmail.com so active Nodemailer & inquiries keep delivering reliably until a domain mailbox is created in cPanel.",
    location: "content/cms/site.json + .env.local",
  },

  // Content & Menu Copy
  {
    id: "menu-typos-errors",
    title: "Fix Menu Typos & Wrong Dish/Location Copy",
    status: "done",
    section: "Content & Menu Copy",
    detail:
      "Corrected 'Everyday Value Meal & Deals', '1st Deal', 'tamarind', 'cashew nut', 'bhajiya', Lamb Madras description (lamb instead of chicken), and removed 'crown street' from the chaat heading.",
    location: "content/cms/menu.json",
  },
  {
    id: "rewrite-filler-copy",
    title: "Rewrite Repetitive Home, About, Catering & FAQ Copy for Windang",
    status: "done",
    section: "Content & Menu Copy",
    detail:
      "Replaced robotic filler ('extensive/essential manner') & 'Sydney' copy with Windang/Illawarra details, highlighted '$50 per person' catering pricing, fixed Catering FAQ #0, and updated Home FAQs & 4.9/5 review badge.",
    location: "pages.json + page.tsx + catering/page.tsx",
  },
  {
    id: "competitor-offtarget-blogs",
    title: "Remove Competitor Mentions (Blu Ginger) & Update Author Attribution",
    status: "done",
    section: "Content & Menu Copy",
    detail:
      "Removed Blu Ginger recommendations/links from blog articles, updated post credits to 'Crown Indian Cuisine Windang', and added local rating context to testimonials.",
    location: "posts.json + src/app/[slug]/page.tsx",
  },
];

const SECTIONS = [
  "All",
  "Technical & Security",
  "SEO & Local Search",
  "Booking, Mobile & UX",
  "Hours, Prices & Offers",
  "Content & Menu Copy",
  "CMS & Platform",
] as const;

export function UpdateStatusBoard() {
  const [statusFilter, setStatusFilter] = useState<"all" | "done" | "pending">("all");
  const [sectionFilter, setSectionFilter] = useState<string>("All");
  const [query, setQuery] = useState("");

  const doneCount = AUDIT_ITEMS.filter((i) => i.status === "done").length;
  const pendingCount = AUDIT_ITEMS.filter((i) => i.status === "pending").length;
  const seoDone = AUDIT_ITEMS.filter(
    (i) => i.section === "SEO & Local Search" && i.status === "done"
  ).length;
  const seoPending = AUDIT_ITEMS.filter(
    (i) => i.section === "SEO & Local Search" && i.status === "pending"
  ).length;

  const filtered = AUDIT_ITEMS.filter((item) => {
    const matchStatus = statusFilter === "all" || item.status === statusFilter;
    const matchSection = sectionFilter === "All" || item.section === sectionFilter;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.detail.toLowerCase().includes(q) ||
      item.section.toLowerCase().includes(q) ||
      (item.location || "").toLowerCase().includes(q);
    return matchStatus && matchSection && matchQ;
  });

  return (
    <div className="space-y-6">
      {/* Top KPI Summary Table / Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-emerald-500/25 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-emerald-800 uppercase">
              Done
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="font-display mt-1.5 text-3xl text-[#1A2D1F]">{doneCount}</p>
          <p className="mt-0.5 text-xs text-[#54595F]">Completed &amp; verified</p>
        </div>

        <div className="rounded-xl border border-amber-500/35 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-amber-900 uppercase">
              Pending
            </span>
            <Clock3 className="h-4 w-4 text-amber-700" />
          </div>
          <p className="font-display mt-1.5 text-3xl text-[#1A2D1F]">{pendingCount}</p>
          <p className="mt-0.5 text-xs text-[#54595F]">Copy, SEO meta, pricing &amp; media</p>
        </div>

        <div className="rounded-xl border border-[#1A2D1F]/15 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-[#54595F] uppercase">
              SEO Pointers
            </span>
            <Search className="h-4 w-4 text-[#FF9C00]" />
          </div>
          <p className="font-display mt-1.5 text-3xl text-[#1A2D1F]">
            {seoDone}{" "}
            <span className="font-sans text-sm font-medium text-[#54595F]">
              done / {seoPending} pending
            </span>
          </p>
          <p className="mt-0.5 text-xs text-[#54595F]">Schema &amp; sitemaps live</p>
        </div>

        <div className="rounded-xl border border-[#1A2D1F] bg-[#1A2D1F] p-4 text-white shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-[#FF9C00] uppercase">
              Completion
            </span>
            <ShieldCheck className="h-4 w-4 text-[#FF9C00]" />
          </div>
          <p className="font-display mt-1.5 text-3xl">
            {Math.round((doneCount / AUDIT_ITEMS.length) * 100)}%
          </p>
          <p className="mt-0.5 text-xs text-white/75">
            {doneCount} / {AUDIT_ITEMS.length} audit pointers
          </p>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="space-y-3 rounded-xl border border-[#1A2D1F]/12 bg-white p-4 shadow-2xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: `All (${AUDIT_ITEMS.length})` },
                { id: "done", label: `Done (${doneCount})` },
                { id: "pending", label: `Pending (${pendingCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  statusFilter === tab.id
                    ? "bg-[#FF9C00] text-[#1A2D1F] shadow-2xs"
                    : "border border-[#1A2D1F]/15 bg-[#FFFAF3] text-[#1A2D1F] hover:border-[#FF9C00]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#69727d]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search pointers or files..."
              className="w-full rounded-full border border-[#1A2D1F]/15 bg-[#FFFAF3] py-1.5 pr-4 pl-9 text-xs text-[#1A2D1F] placeholder:text-[#69727d] focus:border-[#FF9C00] focus:outline-none sm:text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 border-t border-[#1A2D1F]/10 pt-3">
          {SECTIONS.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setSectionFilter(sec)}
              className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
                sectionFilter === sec
                  ? "bg-[#1A2D1F] text-white"
                  : "bg-[#1A2D1F]/5 text-[#1A2D1F] hover:bg-[#1A2D1F]/10"
              }`}
            >
              {sec}
            </button>
          ))}
        </div>
      </div>

      {/* Structured Column / Table View */}
      <div className="overflow-hidden rounded-xl border border-[#1A2D1F]/15 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#1A2D1F]/15 bg-[#1A2D1F] text-[11px] font-semibold tracking-wider text-white uppercase">
                <th className="w-12 px-4 py-3.5 text-center">#</th>
                <th className="w-28 px-4 py-3.5">Status</th>
                <th className="hidden w-48 px-4 py-3.5 md:table-cell">Section</th>
                <th className="px-4 py-3.5">Audit Pointer &amp; Details</th>
                <th className="hidden w-56 px-4 py-3.5 lg:table-cell">Scope / Files</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A2D1F]/10 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-[#54595F]">
                    No audit pointers match your selected filter.
                  </td>
                </tr>
              ) : (
                filtered.map((item, idx) => {
                  const isDone = item.status === "done";
                  return (
                    <tr
                      key={item.id}
                      className={`align-top transition hover:bg-[#FFFAF3]/80 ${
                        isDone ? "bg-white" : "bg-amber-50/20"
                      }`}
                    >
                      <td className="px-4 py-4 text-center font-mono text-xs font-semibold text-[#54595F]">
                        {idx + 1}
                      </td>

                      <td className="px-4 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${
                            isDone
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          ) : (
                            <Clock3 className="h-3.5 w-3.5 shrink-0" />
                          )}
                          {isDone ? "Done" : "Pending"}
                        </span>
                      </td>

                      <td className="hidden px-4 py-4 md:table-cell">
                        <span className="inline-block rounded-md bg-[#1A2D1F]/6 px-2.5 py-1 text-xs font-semibold text-[#1A2D1F]">
                          {item.section}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <div className="mb-1 flex flex-wrap items-center gap-2 md:hidden">
                          <span className="rounded-md bg-[#1A2D1F]/6 px-2 py-0.5 text-[11px] font-semibold text-[#1A2D1F]">
                            {item.section}
                          </span>
                        </div>
                        <p className="font-serif-heading text-[15px] font-semibold text-[#1A2D1F]">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#54595F] sm:text-[13px]">
                          {item.detail}
                        </p>
                        {item.location && (
                          <p className="mt-2 font-mono text-[11px] text-[#525c55] lg:hidden">
                            Scope: {item.location}
                          </p>
                        )}
                      </td>

                      <td className="hidden px-4 py-4 font-mono text-xs text-[#525c55] lg:table-cell">
                        {item.location || "—"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
