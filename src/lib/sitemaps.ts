import {
  getCmsMedia,
  getCmsMenu,
  getCmsPages,
  getCmsPosts,
  getCmsSeoMap,
  getCmsSiteSettings,
} from "./cms-store";
import { FEATURED_TRADITIONAL_DISHES, HERO_BANNERS, OCCASION_MENU_TABS } from "./home-data";
import { getCategories, getSiteUrl, getTags, toLocalAsset } from "./site-data";

const LIVE_PAGE_LASTMOD: Record<string, string> = {
  "/": "2026-12-11T11:21:30+00:00",
  "/about-us/": "2025-10-27T05:01:49+00:00",
  "/our-menu/": "2025-10-27T05:04:14+00:00",
  "/blog/": "2025-10-27T05:09:44+00:00",
  "/book-a-table/": "2025-10-27T05:11:25+00:00",
  "/gallery/": "2025-10-27T05:38:22+00:00",
  "/catering/": "2026-03-27T07:11:45+00:00",
  "/offer/": "2026-07-22T12:16:26+00:00",
  "/contact-us/": "2026-12-04T04:31:43+00:00",
};

const LIVE_CATEGORY_LASTMOD: Record<string, string> = {
  catering: "2026-11-30T11:13:31+00:00",
  "indian-food": "2026-12-16T13:04:49+00:00",
  "indian-restaurant": "2026-11-30T11:14:47+00:00",
  uncategorized: "2026-11-30T11:18:41+00:00",
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function formatIsoUtc(input?: string | null): string {
  if (!input) {
    return new Date().toISOString().replace(/\.\d{3}Z$/, "+00:00");
  }
  const hasTz = /(?:Z|[+-]\d{2}:\d{2})$/.test(input.trim());
  const d = new Date(hasTz ? input.trim() : `${input.trim()}Z`);
  if (Number.isNaN(d.getTime())) {
    return new Date().toISOString().replace(/\.\d{3}Z$/, "+00:00");
  }
  return d.toISOString().replace(/\.\d{3}Z$/, "+00:00");
}

function maxIsoDate(dates: Array<string | undefined | null>, fallback?: string): string {
  let maxMs = -Infinity;
  let best = fallback ? formatIsoUtc(fallback) : "";
  for (const raw of dates) {
    if (!raw) continue;
    const iso = formatIsoUtc(raw);
    const ms = Date.parse(iso);
    if (!Number.isNaN(ms) && ms >= maxMs) {
      maxMs = ms;
      best = iso;
    }
  }
  return best || formatIsoUtc();
}

function toAbsoluteSiteUrl(raw?: string | null, siteUrl = getSiteUrl()): string {
  if (!raw) return "";
  const cleaned = toLocalAsset(raw).trim();
  if (!cleaned) return "";
  if (/^https?:\/\//i.test(cleaned)) return cleaned;
  return `${siteUrl}${cleaned.startsWith("/") ? "" : "/"}${cleaned}`;
}

function extractImagesFromHtml(html?: string | null, siteUrl = getSiteUrl()): string[] {
  if (!html) return [];
  const urls: string[] = [];
  const regex = /<img[^>]+src=["']([^"']+)["']/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const abs = toAbsoluteSiteUrl(match[1], siteUrl);
    if (abs) urls.push(abs);
  }
  return urls;
}

function extractSchemaModified(schemaJsonLd?: string): string | undefined {
  if (!schemaJsonLd) return undefined;
  const m = schemaJsonLd.match(/"dateModified"\s*:\s*"([^"]+)"/);
  return m?.[1];
}

function dedupeUrls(urls: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const u of urls) {
    if (!u || seen.has(u)) continue;
    seen.add(u);
    result.push(u);
  }
  return result;
}

const URLSET_HEADER = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>
<urlset xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd http://www.google.com/schemas/sitemap-image/1.1 http://www.google.com/schemas/sitemap-image/1.1/sitemap-image.xsd" xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

interface SitemapUrlEntry {
  loc: string;
  lastmod?: string;
  images?: string[];
}

function renderUrlset(entries: SitemapUrlEntry[]): string {
  const rows = entries.map((entry) => {
    const lines = [`\t<url>`, `\t\t<loc>${escapeXml(entry.loc)}</loc>`];
    if (entry.lastmod) {
      lines.push(`\t\t<lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
    }
    for (const img of entry.images || []) {
      lines.push(`\t\t<image:image>`, `\t\t\t<image:loc>${escapeXml(img)}</image:loc>`, `\t\t</image:image>`);
    }
    lines.push(`\t</url>`);
    return lines.join("\n");
  });

  return `${URLSET_HEADER}
${rows.join("\n")}
</urlset>
<!-- XML Sitemap generated dynamically by Crown Indian Cuisine Windang -->
`;
}

async function buildPageEntries(siteUrl = getSiteUrl()): Promise<SitemapUrlEntry[]> {
  const [pagesMap, seoMap, menu, media] = await Promise.all([
    getCmsPages(),
    getCmsSeoMap(),
    getCmsMenu(),
    getCmsMedia(),
  ]);

  const pageOrder = [
    "home",
    "about-us",
    "our-menu",
    "blog",
    "book-a-table",
    "gallery",
    "catering",
    "offer",
    "contact-us",
  ];
  const allPages = Object.values(pagesMap).sort((a, b) => {
    const ia = pageOrder.indexOf(a.slug);
    const ib = pageOrder.indexOf(b.slug);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.route.localeCompare(b.route);
  });

  return allPages.map((page) => {
    const route = page.route.startsWith("/") ? page.route : `/${page.route}`;
    const seoRecord = seoMap[route];
    const lastmod = maxIsoDate([
      seoRecord?.updatedAt,
      extractSchemaModified(seoRecord?.schemaJsonLd),
      LIVE_PAGE_LASTMOD[route],
    ]);

    const imgs: string[] = [];
    if (page.ogImage) imgs.push(toAbsoluteSiteUrl(page.ogImage, siteUrl));
    if (seoRecord?.ogImage) imgs.push(toAbsoluteSiteUrl(seoRecord.ogImage, siteUrl));

    if (route === "/") {
      for (const b of page.heroBanners || HERO_BANNERS) {
        if (b.src) imgs.push(toAbsoluteSiteUrl(b.src, siteUrl));
      }
      for (const card of FEATURED_TRADITIONAL_DISHES) {
        if (card.image) imgs.push(toAbsoluteSiteUrl(card.image, siteUrl));
      }
      for (const tab of OCCASION_MENU_TABS) {
        for (const item of tab.items) {
          if (item.image) imgs.push(toAbsoluteSiteUrl(item.image, siteUrl));
        }
      }
      for (const g of media.gallery.slice(0, 6)) {
        if (g.image) imgs.push(toAbsoluteSiteUrl(g.image, siteUrl));
      }
    } else if (route === "/our-menu/") {
      for (const cat of menu.categories) {
        for (const item of cat.items) {
          if (item.image) imgs.push(toAbsoluteSiteUrl(item.image, siteUrl));
        }
      }
    } else if (route === "/offer/") {
      for (const o of media.offers.filter((item) => item.active !== false)) {
        if (o.image) imgs.push(toAbsoluteSiteUrl(o.image, siteUrl));
      }
    } else if (route === "/gallery/") {
      for (const g of media.gallery) {
        if (g.image) imgs.push(toAbsoluteSiteUrl(g.image, siteUrl));
      }
    } else if (page.heroImage) {
      imgs.push(toAbsoluteSiteUrl(page.heroImage, siteUrl));
    }

    return {
      loc: `${siteUrl}${route}`,
      lastmod,
      images: dedupeUrls(imgs),
    };
  });
}

async function buildPostEntries(siteUrl = getSiteUrl()): Promise<SitemapUrlEntry[]> {
  const posts = await getCmsPosts();
  return posts.map((post) => {
    const imgs = dedupeUrls([
      ...(post.featuredImage ? [toAbsoluteSiteUrl(post.featuredImage, siteUrl)] : []),
      ...extractImagesFromHtml(post.contentHtml, siteUrl),
    ]);
    return {
      loc: `${siteUrl}/${post.slug}/`,
      lastmod: formatIsoUtc(post.modified || post.date),
      images: imgs,
    };
  });
}

async function buildCategoryEntries(siteUrl = getSiteUrl()): Promise<SitemapUrlEntry[]> {
  const [posts, seoMap] = await Promise.all([getCmsPosts(), getCmsSeoMap()]);
  const categories = getCategories();

  return categories.map((cat) => {
    const catPosts = posts.filter((p) => p.categories.includes(cat.slug));
    const route = `/category/${cat.slug}/`;
    const lastmod = maxIsoDate(
      [
        seoMap[route]?.updatedAt,
        ...catPosts.map((p) => p.modified || p.date),
        LIVE_CATEGORY_LASTMOD[cat.slug],
      ],
      LIVE_CATEGORY_LASTMOD[cat.slug]
    );
    return {
      loc: `${siteUrl}${route}`,
      lastmod,
    };
  });
}

async function buildTagEntries(siteUrl = getSiteUrl()): Promise<SitemapUrlEntry[]> {
  const [posts, seoMap] = await Promise.all([getCmsPosts(), getCmsSeoMap()]);
  const tags = getTags();

  return tags.map((tag) => {
    const tagPosts = posts.filter((p) => p.tags.includes(tag.slug));
    const route = `/tag/${tag.slug}/`;
    const lastmod = maxIsoDate([
      seoMap[route]?.updatedAt,
      ...tagPosts.map((p) => p.modified || p.date),
    ]);
    return {
      loc: `${siteUrl}${route}`,
      lastmod,
    };
  });
}

export async function generateSitemapIndexXml(): Promise<string> {
  const siteUrl = getSiteUrl();
  const [settings, postEntries, pageEntries, categoryEntries, tagEntries] = await Promise.all([
    getCmsSiteSettings(),
    buildPostEntries(siteUrl),
    buildPageEntries(siteUrl),
    buildCategoryEntries(siteUrl),
    buildTagEntries(siteUrl),
  ]);

  const crawlers = settings.crawlers;
  const partitions: Array<{ loc: string; lastmod: string }> = [
    {
      loc: `${siteUrl}/post-sitemap.xml`,
      lastmod: maxIsoDate(postEntries.map((e) => e.lastmod)),
    },
    {
      loc: `${siteUrl}/page-sitemap.xml`,
      lastmod: maxIsoDate(pageEntries.map((e) => e.lastmod)),
    },
  ];

  if (crawlers?.sitemapIncludeCategories !== false) {
    partitions.push({
      loc: `${siteUrl}/category-sitemap.xml`,
      lastmod: maxIsoDate(categoryEntries.map((e) => e.lastmod)),
    });
  }

  if (crawlers?.sitemapIncludeTags === true) {
    partitions.push({
      loc: `${siteUrl}/tag-sitemap.xml`,
      lastmod: maxIsoDate(tagEntries.map((e) => e.lastmod)),
    });
  }

  const body = partitions
    .map(
      (part) => `\t<sitemap>
\t\t<loc>${escapeXml(part.loc)}</loc>
\t\t<lastmod>${escapeXml(part.lastmod)}</lastmod>
\t</sitemap>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</sitemapindex>
<!-- XML Sitemap Index generated dynamically by Crown Indian Cuisine Windang -->
`;
}

export async function generatePostSitemapXml(): Promise<string> {
  const entries = await buildPostEntries();
  return renderUrlset(entries);
}

export async function generatePageSitemapXml(): Promise<string> {
  const entries = await buildPageEntries();
  return renderUrlset(entries);
}

export async function generateCategorySitemapXml(): Promise<string> {
  const settings = await getCmsSiteSettings();
  if (settings.crawlers?.sitemapIncludeCategories === false) {
    return renderUrlset([]);
  }
  const entries = await buildCategoryEntries();
  return renderUrlset(entries);
}

export async function generateTagSitemapXml(): Promise<string> {
  const entries = await buildTagEntries();
  return renderUrlset(entries);
}

export function generateSitemapXsl(): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="2.0"
  xmlns:html="http://www.w3.org/TR/REC-html40"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
  xmlns:sitemap="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/">
    <html xmlns="http://www.w3.org/1999/xhtml">
      <head>
        <title>XML Sitemap — Crown Indian Cuisine Windang</title>
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
        <style type="text/css">
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 14px; color: #1a2d1f; margin: 0; background: #fbf9f5; }
          #header { background: #1a2d1f; color: #fff; padding: 24px 32px; border-bottom: 4px solid #ff9c00; }
          #header h1 { margin: 0 0 6px 0; font-size: 22px; font-weight: 700; }
          #header p { margin: 0; color: #e2e8e3; font-size: 13px; }
          #header a { color: #ff9c00; text-decoration: none; font-weight: 600; }
          #content { max-width: 1120px; margin: 24px auto; padding: 0 20px 40px; }
          .summary { margin-bottom: 16px; padding: 12px 16px; background: #fff; border: 1px solid #e5e0d5; border-radius: 10px; font-size: 13px; }
          table { width: 100%; border-collapse: collapse; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.04); }
          th { background: #f3efe6; text-align: left; padding: 11px 14px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.04em; color: #525c55; border-bottom: 1px solid #e5e0d5; }
          td { padding: 10px 14px; border-bottom: 1px solid #f0ece3; font-size: 13px; word-break: break-all; }
          tr:hover td { background: #fffaf0; }
          a { color: #1a2d1f; text-decoration: none; }
          a:hover { color: #ff9c00; text-decoration: underline; }
          .badge { display: inline-block; background: #ff9c00; color: #0f1f14; font-weight: 700; font-size: 11px; padding: 2px 8px; border-radius: 999px; }
        </style>
      </head>
      <body>
        <div id="header">
          <h1>Crown Indian Cuisine Windang — XML Sitemap</h1>
          <p>Generated dynamically from live CMS data. <a href="/sitemap_index.xml">View Sitemap Index</a></p>
        </div>
        <div id="content">
          <xsl:if test="count(sitemap:sitemapindex/sitemap:sitemap) &gt; 0">
            <div class="summary">
              This XML Sitemap Index contains <strong><xsl:value-of select="count(sitemap:sitemapindex/sitemap:sitemap)"/></strong> partitioned sitemaps.
            </div>
            <table>
              <thead>
                <tr>
                  <th>Sitemap Partition</th>
                  <th>Last Modified</th>
                </tr>
              </thead>
              <tbody>
                <xsl:for-each select="sitemap:sitemapindex/sitemap:sitemap">
                  <tr>
                    <td>
                      <xsl:variable name="itemURL"><xsl:value-of select="sitemap:loc"/></xsl:variable>
                      <a href="{$itemURL}"><xsl:value-of select="sitemap:loc"/></a>
                    </td>
                    <td><xsl:value-of select="sitemap:lastmod"/></td>
                  </tr>
                </xsl:for-each>
              </tbody>
            </table>
          </xsl:if>
          <xsl:if test="count(sitemap:urlset/sitemap:url) &gt; 0">
            <div class="summary">
              This XML Sitemap contains <strong><xsl:value-of select="count(sitemap:urlset/sitemap:url)"/></strong> URLs.
            </div>
            <table>
              <thead>
                <tr>
                  <th>URL</th>
                  <th>Images</th>
                  <th>Last Modified</th>
                </tr>
              </thead>
              <tbody>
                <xsl:for-each select="sitemap:urlset/sitemap:url">
                  <tr>
                    <td>
                      <xsl:variable name="itemURL"><xsl:value-of select="sitemap:loc"/></xsl:variable>
                      <a href="{$itemURL}"><xsl:value-of select="sitemap:loc"/></a>
                    </td>
                    <td>
                      <xsl:if test="count(image:image) &gt; 0">
                        <span class="badge"><xsl:value-of select="count(image:image)"/></span>
                      </xsl:if>
                    </td>
                    <td><xsl:value-of select="sitemap:lastmod"/></td>
                  </tr>
                </xsl:for-each>
              </tbody>
            </table>
          </xsl:if>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>`;
}

export const XML_HEADERS = {
  "Content-Type": "application/xml; charset=utf-8",
  "X-Robots-Tag": "noindex, follow",
  "Cache-Control": "no-store, max-age=0",
};
