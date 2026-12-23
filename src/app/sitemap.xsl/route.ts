import { generateSitemapXsl } from "@/lib/sitemaps";

export async function GET() {
  return new Response(generateSitemapXsl(), {
    status: 200,
    headers: {
      "Content-Type": "text/xsl; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
