import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getCmsMedia, saveCmsMedia } from "@/lib/cms-store";
import type { CmsMediaCard } from "@/lib/cms-types";

function walkMediaFiles(dir: string, rootPublic: string, results: string[] = []): string[] {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkMediaFiles(full, rootPublic, results);
    } else if (/\.(jpg|jpeg|png|webp|gif|avif|svg)$/i.test(entry.name)) {
      results.push("/" + path.relative(rootPublic, full).replace(/\\/g, "/"));
    }
  }
  return results;
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const media = await getCmsMedia();
  const publicDir = path.join(process.cwd(), "public");
  const library = walkMediaFiles(path.join(publicDir, "wp-content", "uploads"), publicDir);
  return NextResponse.json({ ...media, library });
}

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as { offers: CmsMediaCard[]; gallery: CmsMediaCard[] };
  await saveCmsMedia(body);
  revalidatePath("/offer/");
  revalidatePath("/gallery/");
  return NextResponse.json({ ok: true, data: body });
}
