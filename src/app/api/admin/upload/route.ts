import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";

const IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".svg"]);

async function collectImages(dir: string, publicRoot: string, out: Array<{ url: string; mtime: number }>) {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await collectImages(full, publicRoot, out);
      } else if (IMAGE_EXTS.has(path.extname(entry.name).toLowerCase())) {
        const rel = path.relative(publicRoot, full).split(path.sep).join("/");
        const stat = await fs.stat(full).catch(() => null);
        out.push({ url: `/${rel}`, mtime: stat?.mtimeMs || 0 });
      }
    }
  } catch {
    // Directory may not exist yet
  }
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const publicRoot = path.join(process.cwd(), "public");
  const uploadsRoot = path.join(publicRoot, "wp-content", "uploads");
  const found: Array<{ url: string; mtime: number }> = [];
  await collectImages(uploadsRoot, publicRoot, found);

  // Prioritize admin/seo custom uploads first, then newest migrated images
  found.sort((a, b) => {
    const aCustom = a.url.includes("/uploads/seo/") || a.url.includes("/uploads/admin/") ? 1 : 0;
    const bCustom = b.url.includes("/uploads/seo/") || b.url.includes("/uploads/admin/") ? 1 : 0;
    if (aCustom !== bCustom) return bCustom - aCustom;
    return b.mtime - a.mtime;
  });

  return NextResponse.json({
    images: found.slice(0, 120).map((item) => item.url),
  });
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
    const targetDir = path.join(process.cwd(), "public", "wp-content", "uploads", folder);
    await fs.mkdir(targetDir, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(path.join(targetDir, filename), buffer);

    return NextResponse.json({
      ok: true,
      url: `/wp-content/uploads/${folder}/${filename}`,
    });
  } catch {
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
