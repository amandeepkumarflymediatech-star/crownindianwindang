import {
  getCmsMedia,
  getCmsMenu,
  getCmsPages,
  getCmsPosts,
  getCmsSiteSettings,
} from "./cms-store";
import { getCategories, getSiteUrl } from "./site-data";

export async function generateLlmsTxt(): Promise<string> {
  const [settings, pagesMap, menu, posts, media] = await Promise.all([
    getCmsSiteSettings(),
    getCmsPages(),
    getCmsMenu(),
    getCmsPosts(),
    getCmsMedia(),
  ]);
  const pages = Object.values(pagesMap);
  const siteUrl = getSiteUrl();
  const categories = getCategories();
  const crawlers = settings.crawlers!;

  const totalDishes = menu.categories.reduce((sum, c) => sum + c.items.length, 0);

  const lines: string[] = [
    `# ${settings.brandName}`,
    "",
    `> ${crawlers.llmsSummary || settings.tagline}`,
    "",
    "## Restaurant Overview",
    `- **Address:** ${settings.address}`,
    `- **Phone:** ${settings.phone}`,
    `- **Email:** ${settings.email}`,
    `- **Opening Hours:** ${settings.hours.dailySummary} | Lunch: ${settings.hours.lunchHours} | Dinner: ${settings.hours.dinnerHours}`,
    `- **Order Online:** ${settings.orderOnlineUrl}`,
    `- **Sitemap Index:** ${siteUrl}/sitemap_index.xml`,
    "",
    "## Main Pages",
    ...pages.map(
      (p) => `- [${p.heading}](${siteUrl}${p.route}): ${p.seoDescription || p.subheading}`
    ),
    "",
    `## Menu Categories (${menu.categories.length} categories, ${totalDishes} dishes)`,
    ...menu.categories.map((cat) => {
      const sample = cat.items
        .slice(0, 4)
        .map((i) => `${i.name}${i.price ? ` (${i.price})` : ""}`)
        .join(", ");
      return `- **${cat.title}** (${cat.items.length} items): ${sample}`;
    }),
    "",
    `## Special Offers & Gallery`,
    `- Active Offers: ${media.offers.filter((o) => o.active !== false).length} ([View Offers](${siteUrl}/offer/))`,
    `- Photo Gallery: ${media.gallery.length} photos ([View Gallery](${siteUrl}/gallery/))`,
    "",
    `## Blog Categories (${categories.length})`,
    ...categories.map((c) => `- [${c.name}](${siteUrl}/category/${c.slug}/)`),
    "",
    `## Recent Blog Guides (${posts.length} published)`,
    ...posts.slice(0, 20).map(
      (post) =>
        `- [${post.title}](${siteUrl}/${post.slug}/)${
          post.description ? `: ${post.description}` : ""
        }`
    ),
  ];

  if (crawlers.llmsExtraNotes?.trim()) {
    lines.push("", "## Notes for AI Assistants", crawlers.llmsExtraNotes.trim());
  }

  return lines.join("\n") + "\n";
}
