import type { MetadataRoute } from "next";
import { getCmsSiteSettings } from "@/lib/cms-store";
import { getSiteUrl } from "@/lib/site-data";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getCmsSiteSettings();
  const crawlers = settings.crawlers;

  const allow = crawlers?.robotsAllow?.length ? crawlers.robotsAllow : ["/"];
  const disallow = crawlers?.robotsDisallow || ["/admin/", "/api/"];
  const includeSitemap = crawlers?.robotsIncludeSitemap !== false;

  return {
    rules: [
      {
        userAgent: "*",
        allow,
        disallow,
      },
    ],
    ...(includeSitemap ? { sitemap: `${getSiteUrl()}/sitemap_index.xml` } : {}),
  };
}
