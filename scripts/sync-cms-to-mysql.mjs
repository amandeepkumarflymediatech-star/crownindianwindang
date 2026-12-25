import fs from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.join(process.cwd(), ".env.local"));
loadEnvFile(path.join(process.cwd(), ".env"));

async function getPool() {
  const urlStr = process.env.DATABASE_URL?.trim();
  if (urlStr && urlStr.startsWith("mysql://")) {
    const parsed = new URL(urlStr);
    return mysql.createPool({
      host: parsed.hostname || "127.0.0.1",
      port: Number(parsed.port || "3306"),
      user: decodeURIComponent(parsed.username || "root"),
      password: decodeURIComponent(parsed.password || ""),
      database: parsed.pathname.replace(/^\/+/, "") || "crown_indian_windang",
      waitForConnections: true,
      connectionLimit: 5,
    });
  }
  return mysql.createPool({
    host: process.env.MYSQL_HOST?.trim() || "127.0.0.1",
    port: Number(process.env.MYSQL_PORT || "3306"),
    user: process.env.MYSQL_USER?.trim() || "root",
    password: process.env.MYSQL_PASSWORD ?? "",
    database: process.env.MYSQL_DATABASE?.trim() || "crown_indian_windang",
    waitForConnections: true,
    connectionLimit: 5,
  });
}

function readCmsJson(name) {
  return JSON.parse(fs.readFileSync(path.join(process.cwd(), "content", "cms", name), "utf8"));
}

async function run() {
  const pool = await getPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 1. Site settings
    const site = readCmsJson("site.json");
    await conn.query(
      "INSERT INTO cms_site_settings (id, data) VALUES (?, ?) ON DUPLICATE KEY UPDATE data=VALUES(data)",
      ["default", JSON.stringify(site)]
    );

    // 2. Pages
    const pages = readCmsJson("pages.json");
    await conn.query("DELETE FROM cms_pages");
    let order = 0;
    for (const p of Object.values(pages)) {
      await conn.query(
        "INSERT INTO cms_pages (slug, route, heading, is_custom, sort_order, data) VALUES (?, ?, ?, ?, ?, ?)",
        [p.slug, p.route, p.heading, p.isCustom ? 1 : 0, order++, JSON.stringify(p)]
      );
    }

    // 3. Menu categories
    const menu = readCmsJson("menu.json");
    await conn.query("DELETE FROM cms_menu_categories");
    order = 0;
    for (const c of menu.categories || []) {
      await conn.query(
        "INSERT INTO cms_menu_categories (id, title, subtitle, sort_order, items_json) VALUES (?, ?, ?, ?, ?)",
        [c.id, c.title, c.subtitle || "", order++, JSON.stringify(c.items || [])]
      );
    }

    // 4. Media (offers + gallery)
    const media = readCmsJson("media.json");
    await conn.query("DELETE FROM cms_media_items");
    order = 0;
    for (const o of media.offers || []) {
      await conn.query(
        "INSERT INTO cms_media_items (id, kind, title, image, alt, caption, active, sort_order) VALUES (?, 'offer', ?, ?, ?, ?, ?, ?)",
        [o.id, o.title, o.image, o.alt || "", o.caption || "", o.active === false ? 0 : 1, order++]
      );
    }
    order = 0;
    for (const g of media.gallery || []) {
      await conn.query(
        "INSERT INTO cms_media_items (id, kind, title, image, alt, caption, active, sort_order) VALUES (?, 'gallery', ?, ?, ?, ?, ?, ?)",
        [g.id, g.title, g.image, g.alt || "", g.caption || "", g.active === false ? 0 : 1, order++]
      );
    }

    // 5. Posts
    const posts = readCmsJson("posts.json");
    await conn.query("DELETE FROM cms_posts");
    for (const p of posts) {
      await conn.query(
        `INSERT INTO cms_posts
          (id, slug, title, seo_title, description, published_at, modified_at, categories_json, tags_json, featured_image, featured_image_alt, excerpt, content_html, published)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.id,
          p.slug,
          p.title,
          p.seoTitle || "",
          p.description || "",
          p.date,
          p.modified,
          JSON.stringify(p.categories || []),
          JSON.stringify(p.tags || []),
          p.featuredImage || "",
          p.featuredImageAlt || "",
          p.excerpt || "",
          p.contentHtml || "",
          p.published === false ? 0 : 1,
        ]
      );
    }

    // 6. SEO records
    const seoMap = readCmsJson("seo.json");
    await conn.query("DELETE FROM cms_seo_records");
    for (const r of Object.values(seoMap)) {
      await conn.query(
        `INSERT INTO cms_seo_records
          (route, type, title, description, canonical, robots, og_title, og_description, og_image, og_type, schema_json_ld, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          r.route,
          r.type,
          r.title,
          r.description || "",
          r.canonical || "",
          r.robots || "index, follow",
          r.ogTitle || "",
          r.ogDescription || "",
          r.ogImage || "",
          r.ogType || "website",
          r.schemaJsonLd || "",
          r.updatedAt || null,
        ]
      );
    }

    await conn.commit();
    console.log(
      `Synced to MySQL: ${Object.keys(pages).length} pages, ${(menu.categories || []).length} menu categories, ${(media.offers || []).length} offers, ${(media.gallery || []).length} gallery photos, ${posts.length} posts, ${Object.keys(seoMap).length} SEO records.`
    );
  } catch (err) {
    await conn.rollback();
    console.error("MySQL sync failed:", err);
    process.exitCode = 1;
  } finally {
    conn.release();
    await pool.end();
  }
}

run();
