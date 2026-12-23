import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getCmsInquiries, saveCmsInquiries } from "@/lib/cms-store";
import type { CmsInquiry } from "@/lib/cms-types";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ inquiries: await getCmsInquiries() });
}

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id, status } = (await req.json()) as {
    id?: string;
    status?: CmsInquiry["status"];
  };
  if (!id || !status) {
    return NextResponse.json({ error: "Missing id or status." }, { status: 400 });
  }
  const list = await getCmsInquiries();
  const idx = list.findIndex((i) => i.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
  }
  list[idx].status = status;
  await saveCmsInquiries(list);
  return NextResponse.json({ ok: true, inquiry: list[idx] });
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id." }, { status: 400 });
  }
  const list = (await getCmsInquiries()).filter((i) => i.id !== id);
  await saveCmsInquiries(list);
  return NextResponse.json({ ok: true });
}
