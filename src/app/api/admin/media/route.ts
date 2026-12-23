import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getCmsMedia, saveCmsMedia } from "@/lib/cms-store";
import type { CmsMediaCard } from "@/lib/cms-types";
import { listStorageImages } from "@/lib/storage";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const [media, library] = await Promise.all([
    getCmsMedia(),
    listStorageImages(500),
  ]);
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
  revalidatePath("/sitemap_index.xml");
  revalidatePath("/page-sitemap.xml");
  return NextResponse.json({ ok: true, data: body });
}
