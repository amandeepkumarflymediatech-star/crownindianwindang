import { generatePageSitemapXml, XML_HEADERS } from "@/lib/sitemaps";

export const dynamic = "force-dynamic";

export async function GET() {
  const xml = await generatePageSitemapXml();
  return new Response(xml, { status: 200, headers: XML_HEADERS });
}
