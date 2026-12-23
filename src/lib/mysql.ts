import mysql, { type Pool, type SslOptions } from "mysql2/promise";

export interface MysqlConnectionConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  ssl?: SslOptions;
  connectTimeout: number;
}

declare global {
  var __crownMysqlPool: Pool | undefined;
  var __crownMysqlReady: boolean | undefined;
  var __crownMysqlInitPromise: Promise<boolean> | undefined;
  var __crownMysqlLastError: string | undefined;
}

function resolveSslConfig(urlSslParam?: string | null): SslOptions | undefined {
  const envSsl = (process.env.MYSQL_SSL || urlSslParam || "").trim().toLowerCase();
  if (!envSsl || envSsl === "false" || envSsl === "0" || envSsl === "disable" || envSsl === "disabled") {
    return undefined;
  }
  const rejectUnauthorized =
    envSsl === "insecure" ||
    envSsl === "skip-verify" ||
    process.env.MYSQL_SSL_REJECT_UNAUTHORIZED === "false"
      ? false
      : true;
  return { rejectUnauthorized };
}

export function getMysqlConfig(): MysqlConnectionConfig {
  const timeout = Number(process.env.MYSQL_CONNECT_TIMEOUT || "10000") || 10000;
  const urlStr = process.env.DATABASE_URL?.trim();
  if (urlStr && urlStr.startsWith("mysql://")) {
    try {
      const parsed = new URL(urlStr);
      const sslParam =
        parsed.searchParams.get("ssl") ||
        parsed.searchParams.get("ssl-mode") ||
        parsed.searchParams.get("sslmode");
      return {
        host: parsed.hostname || "127.0.0.1",
        port: Number(parsed.port || "3306"),
        user: decodeURIComponent(parsed.username || "root"),
        password: decodeURIComponent(parsed.password || ""),
        database: parsed.pathname.replace(/^\/+/, "") || "crown_indian_windang",
        ssl: resolveSslConfig(sslParam),
        connectTimeout: timeout,
      };
    } catch {
      // Fallback to discrete MYSQL_* vars below
    }
  }

  return {
    host: process.env.MYSQL_HOST?.trim() || "127.0.0.1",
    port: Number(process.env.MYSQL_PORT || "3306"),
    user: process.env.MYSQL_USER?.trim() || "root",
    password: process.env.MYSQL_PASSWORD ?? "",
    database: process.env.MYSQL_DATABASE?.trim() || "crown_indian_windang",
    ssl: resolveSslConfig(),
    connectTimeout: timeout,
  };
}

const CREATE_TABLES_SQL = [
  `CREATE TABLE IF NOT EXISTS cms_site_settings (
    id VARCHAR(64) PRIMARY KEY,
    data LONGTEXT NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS cms_pages (
    slug VARCHAR(120) PRIMARY KEY,
    route VARCHAR(255) NOT NULL,
    heading VARCHAR(255) NOT NULL,
    is_custom TINYINT(1) NOT NULL DEFAULT 0,
    sort_order INT NOT NULL DEFAULT 0,
    data LONGTEXT NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS cms_menu_categories (
    id VARCHAR(120) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    subtitle TEXT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    items_json LONGTEXT NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS cms_posts (
    id INT PRIMARY KEY,
    slug VARCHAR(160) NOT NULL UNIQUE,
    title VARCHAR(500) NOT NULL,
    seo_title VARCHAR(500) NULL,
    description TEXT NULL,
    published_at VARCHAR(64) NULL,
    modified_at VARCHAR(64) NULL,
    categories_json TEXT NULL,
    tags_json TEXT NULL,
    featured_image VARCHAR(500) NULL,
    featured_image_alt VARCHAR(500) NULL,
    excerpt TEXT NULL,
    content_html LONGTEXT NULL,
    published TINYINT(1) NOT NULL DEFAULT 1
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS cms_media_items (
    id VARCHAR(120) PRIMARY KEY,
    kind ENUM('offer','gallery') NOT NULL,
    title VARCHAR(255) NULL,
    image VARCHAR(500) NOT NULL,
    alt VARCHAR(500) NULL,
    caption TEXT NULL,
    active TINYINT(1) NOT NULL DEFAULT 1,
    sort_order INT NOT NULL DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS cms_seo_records (
    route VARCHAR(255) PRIMARY KEY,
    type VARCHAR(32) NOT NULL,
    title VARCHAR(500) NOT NULL,
    description TEXT NULL,
    canonical VARCHAR(500) NULL,
    robots VARCHAR(255) NULL,
    og_title VARCHAR(500) NULL,
    og_description TEXT NULL,
    og_image VARCHAR(500) NULL,
    og_type VARCHAR(32) NULL,
    schema_json_ld LONGTEXT NULL,
    updated_at VARCHAR(64) NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS cms_inquiries (
    id VARCHAR(120) PRIMARY KEY,
    form_type VARCHAR(32) NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(64) NOT NULL,
    preferred_date VARCHAR(64) NULL,
    message TEXT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'new',
    created_at VARCHAR(64) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

function createConfiguredPool(cfg: MysqlConnectionConfig): Pool {
  return mysql.createPool({
    host: cfg.host,
    port: cfg.port,
    user: cfg.user,
    password: cfg.password,
    database: cfg.database,
    ssl: cfg.ssl,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    connectTimeout: cfg.connectTimeout,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
  });
}

async function initMysqlSchema(): Promise<boolean> {
  if (process.env.MYSQL_ENABLED === "false") {
    globalThis.__crownMysqlLastError = "Disabled via MYSQL_ENABLED=false";
    return false;
  }

  const cfg = getMysqlConfig();
  try {
    if (!globalThis.__crownMysqlPool) {
      globalThis.__crownMysqlPool = createConfiguredPool(cfg);
    }

    try {
      await globalThis.__crownMysqlPool.query("SELECT 1");
    } catch (connErr) {
      const code = (connErr as { code?: string; errno?: number })?.code;
      const errno = (connErr as { errno?: number })?.errno;
      // Only try CREATE DATABASE if the database does not exist yet (local dev).
      // WHM/cPanel databases are pre-created and DB users rarely have CREATE DATABASE privileges.
      if (code === "ER_BAD_DB_ERROR" || errno === 1049) {
        await globalThis.__crownMysqlPool.end().catch(() => {});
        globalThis.__crownMysqlPool = undefined;

        const bootstrap = await mysql.createConnection({
          host: cfg.host,
          port: cfg.port,
          user: cfg.user,
          password: cfg.password,
          ssl: cfg.ssl,
          connectTimeout: cfg.connectTimeout,
        });
        await bootstrap.query(
          `CREATE DATABASE IF NOT EXISTS \`${cfg.database.replace(/`/g, "")}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
        );
        await bootstrap.end();

        globalThis.__crownMysqlPool = createConfiguredPool(cfg);
      } else {
        throw connErr;
      }
    }

    for (const stmt of CREATE_TABLES_SQL) {
      await globalThis.__crownMysqlPool.query(stmt);
    }

    globalThis.__crownMysqlReady = true;
    globalThis.__crownMysqlLastError = undefined;
    return true;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    globalThis.__crownMysqlReady = false;
    globalThis.__crownMysqlLastError = msg;
    globalThis.__crownMysqlInitPromise = undefined;
    if (globalThis.__crownMysqlPool) {
      await globalThis.__crownMysqlPool.end().catch(() => {});
      globalThis.__crownMysqlPool = undefined;
    }
    return false;
  }
}

export async function ensureMysqlPool(): Promise<Pool | null> {
  if (globalThis.__crownMysqlReady && globalThis.__crownMysqlPool) {
    return globalThis.__crownMysqlPool;
  }
  if (!globalThis.__crownMysqlInitPromise) {
    globalThis.__crownMysqlInitPromise = initMysqlSchema();
  }
  const ok = await globalThis.__crownMysqlInitPromise;
  return ok && globalThis.__crownMysqlPool ? globalThis.__crownMysqlPool : null;
}

export async function getMysqlStatus(): Promise<{
  connected: boolean;
  host: string;
  port: number;
  database: string;
  error?: string;
}> {
  const cfg = getMysqlConfig();
  const pool = await ensureMysqlPool();
  return {
    connected: Boolean(pool),
    host: cfg.host,
    port: cfg.port,
    database: cfg.database,
    error: pool ? undefined : globalThis.__crownMysqlLastError,
  };
}
