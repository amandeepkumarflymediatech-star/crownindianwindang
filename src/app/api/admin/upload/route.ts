import path from "node:path";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  IMAGE_EXTS,
  listStorageImages,
  uploadImageToStorage,
} from "@/lib/storage";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const images = await listStorageImages(120);
  return NextResponse.json({ images });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const rawFolder = formData.get("folder");
    const folder = rawFolder === "seo" ? "seo" : "admin";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase() || ".jpg";
    if (!IMAGE_EXTS.has(ext)) {
      return NextResponse.json({ error: "Unsupported image format." }, { status: 400 });
    }

    const baseName = path
      .basename(file.name, ext)
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);

    const filename = `${Date.now()}-${baseName || "upload"}${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await uploadImageToStorage(buffer, folder, filename);

    return NextResponse.json({
      ok: true,
      url: result.url,
      storage: result.storage,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
