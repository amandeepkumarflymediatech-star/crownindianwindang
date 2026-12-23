import { generateLlmsTxt } from "@/lib/crawlers";

export const dynamic = "force-dynamic";

export async function GET() {
  const body = await generateLlmsTxt();
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
