import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getCmsMenu, saveCmsMenu } from "@/lib/cms-store";
import type { CmsMenuCategory } from "@/lib/cms-types";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(await getCmsMenu());
}

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as { categories: CmsMenuCategory[] };
  await saveCmsMenu(body);
  revalidatePath("/");
  revalidatePath("/our-menu/");
  revalidatePath("/sitemap_index.xml");
  revalidatePath("/page-sitemap.xml");
  return NextResponse.json({ ok: true, data: body });
}
