import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getCmsSiteSettings, saveCmsSiteSettings } from "@/lib/cms-store";
import type { SiteSettings } from "@/lib/cms-types";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(await getCmsSiteSettings());
}

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as SiteSettings;
  await saveCmsSiteSettings(body);
  revalidatePath("/", "layout");
  revalidatePath("/contact-us/");
  revalidatePath("/book-a-table/");
  revalidatePath("/catering/");
  revalidatePath("/blog/");
  revalidatePath("/sitemap_index.xml");
  revalidatePath("/post-sitemap.xml");
  revalidatePath("/page-sitemap.xml");
  revalidatePath("/category-sitemap.xml");
  revalidatePath("/tag-sitemap.xml");
  revalidatePath("/sitemap.xml");
  revalidatePath("/robots.txt");
  revalidatePath("/llms.txt");
  revalidatePath("/llms.text");
  return NextResponse.json({ ok: true, data: body });
}
