/**
 * Convert a title or heading into a clean URL-safe slug matching backend CMS rules.
 */
export function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

/**
 * Convert a title or heading into a normalized trailing-slash CMS route path.
 */
export function routeFromTitle(input: string): string {
  const slug = slugifyText(input);
  return slug ? `/${slug}/` : "/";
}
