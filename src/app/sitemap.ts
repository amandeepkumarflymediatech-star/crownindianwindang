import type { MetadataRoute } from "next";
import { getCmsPages, getCmsPosts, getCmsSiteSettings } from "@/lib/cms-store";
import { getCategories, getTags, SITE_URL } from "@/lib/site-data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, pagesMap, posts] = await Promise.all([
    getCmsSiteSettings(),
    getCmsPages(),
    getCmsPosts(),
  ]);
  const crawlers = settings.crawlers;
  const pages = Object.values(pagesMap);
  const now = new Date();

  const pageEntries: MetadataRoute.Sitemap = pages.map((page) => ({
    url: `${SITE_URL}${page.route}`,
    lastModified: now,
    changeFrequency: page.route === "/" ? "daily" : "weekly",
    priority: page.route === "/" ? 1 : 0.8,
  }));

  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE_URL}/${post.slug}/`,
    lastModified: new Date(post.modified || post.date),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const categoryEntries: MetadataRoute.Sitemap =
    crawlers?.sitemapIncludeCategories !== false
      ? getCategories().map((cat) => ({
          url: `${SITE_URL}/category/${cat.slug}/`,
          lastModified: now,
          changeFrequency: "weekly",
          priority: 0.5,
        }))
      : [];

  const tagEntries: MetadataRoute.Sitemap =
    crawlers?.sitemapIncludeTags === true
      ? getTags().map((tag) => ({
          url: `${SITE_URL}/tag/${tag.slug}/`,
          lastModified: now,
          changeFrequency: "weekly",
          priority: 0.4,
        }))
      : [];

  return [...pageEntries, ...postEntries, ...categoryEntries, ...tagEntries];
}
