import fs from "node:fs/promises";
import path from "node:path";
import SftpClient from "ssh2-sftp-client";

export const IMAGE_EXTS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".avif",
  ".svg",
]);

export interface SftpStorageConfig {
  enabled: boolean;
  host: string;
  port: number;
  username: string;
  password?: string;
  privateKey?: string;
  passphrase?: string;
  remoteDir: string;
  publicBaseUrl: string;
  readyTimeout: number;
}

export interface StorageStatus {
  mode: "sftp" | "local";
  connected: boolean;
  host?: string;
  port?: number;
  remoteDir?: string;
  publicBaseUrl?: string;
  error?: string;
}

function normalizePrivateKey(raw?: string): string | undefined {
  if (!raw?.trim()) return undefined;
  const trimmed = raw.trim();
  if (trimmed.includes("BEGIN") && trimmed.includes("PRIVATE KEY")) {
    return trimmed.replace(/\\n/g, "\n");
  }
  // Support base64-encoded PEM keys in .env
  try {
    const decoded = Buffer.from(trimmed, "base64").toString("utf8");
    if (decoded.includes("BEGIN") && decoded.includes("PRIVATE KEY")) {
      return decoded;
    }
  } catch {
    // Ignore decode failure
  }
  return trimmed.replace(/\\n/g, "\n");
}

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "");
}

function normalizeRemoteDir(dir: string): string {
  const cleaned = dir.trim().replace(/\\/g, "/");
  if (!cleaned) return "";
  if (cleaned === "/") return "/";
  return cleaned.replace(/\/+$/, "");
}

function joinRemotePath(base: string, ...segments: string[]): string {
  const cleanSegments = segments
    .map((s) => s.replace(/^\/+|\/+$/g, ""))
    .filter(Boolean);
  if (!base || base === ".") {
    return cleanSegments.join("/");
  }
  if (base === "/") {
    return `/${cleanSegments.join("/")}`;
  }
  return [base.replace(/\/+$/, ""), ...cleanSegments].join("/");
}

async function ensureRemoteDir(client: SftpClient, targetDir: string): Promise<void> {
  if (!targetDir || targetDir === "." || targetDir === "/") return;
  if (await client.exists(targetDir)) return;

  const isAbs = targetDir.startsWith("/");
  const parts = targetDir.split("/").filter(Boolean);
  const toCreate: string[] = [];

  // Walk upward to find the deepest existing ancestor so we never call mkdir on /home or /home/<user>
  for (let i = parts.length; i >= 1; i--) {
    const candidate = (isAbs ? "/" : "") + parts.slice(0, i).join("/");
    if (await client.exists(candidate)) {
      break;
    }
    toCreate.unshift(candidate);
  }

  for (const dir of toCreate) {
    if (!(await client.exists(dir))) {
      await client.mkdir(dir, false);
    }
  }
}

export function getSftpStorageConfig(): SftpStorageConfig {
  const explicit = process.env.WHM_SFTP_ENABLED?.trim().toLowerCase();
  const host = process.env.WHM_SFTP_HOST?.trim() || "";
  const port = Number(process.env.WHM_SFTP_PORT || "22") || 22;
  const username = process.env.WHM_SFTP_USER?.trim() || "";
  const password = process.env.WHM_SFTP_PASSWORD || undefined;
  const privateKey = normalizePrivateKey(process.env.WHM_SFTP_PRIVATE_KEY);
  const passphrase = process.env.WHM_SFTP_PASSPHRASE || undefined;
  const remoteDir = normalizeRemoteDir(process.env.WHM_SFTP_REMOTE_DIR || "");
  const publicBaseUrl = trimTrailingSlash(process.env.WHM_SFTP_PUBLIC_URL?.trim() || "");
  const readyTimeout = Number(process.env.WHM_SFTP_TIMEOUT || "10000") || 10000;

  const hasAuth = Boolean(password || privateKey);
  const hasRequired = Boolean(host && username && remoteDir && publicBaseUrl && hasAuth);
  const enabled = explicit !== "false" && hasRequired;

  return {
    enabled,
    host,
    port,
    username,
    password,
    privateKey,
    passphrase,
    remoteDir,
    publicBaseUrl,
    readyTimeout,
  };
}

async function withSftpClient<T>(
  cfg: SftpStorageConfig,
  fn: (client: SftpClient) => Promise<T>
): Promise<T> {
  const client = new SftpClient();
  try {
    await client.connect({
      host: cfg.host,
      port: cfg.port,
      username: cfg.username,
      password: cfg.password,
      privateKey: cfg.privateKey,
      passphrase: cfg.passphrase,
      readyTimeout: cfg.readyTimeout,
    });
    return await fn(client);
  } finally {
    await client.end().catch(() => {});
  }
}

async function collectLocalImages(
  dir: string,
  publicRoot: string,
  out: Array<{ url: string; mtime: number }>
) {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await collectLocalImages(full, publicRoot, out);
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

async function collectSftpImages(
  client: SftpClient,
  remoteDir: string,
  publicBaseUrl: string,
  subPath = "",
  depth = 0
): Promise<Array<{ url: string; mtime: number }>> {
  if (depth > 2) return [];
  const currentDir = subPath
    ? joinRemotePath(remoteDir, subPath)
    : remoteDir || ".";
  const out: Array<{ url: string; mtime: number }> = [];

  try {
    const entries = await client.list(currentDir);
    for (const entry of entries) {
      if (entry.name.startsWith(".")) continue;
      const rel = subPath ? `${subPath}/${entry.name}` : entry.name;
      if (entry.type === "d") {
        const nested = await collectSftpImages(
          client,
          remoteDir,
          publicBaseUrl,
          rel,
          depth + 1
        );
        out.push(...nested);
      } else if (
        entry.type === "-" &&
        IMAGE_EXTS.has(path.extname(entry.name).toLowerCase())
      ) {
        out.push({
          url: `${publicBaseUrl}/${rel}`,
          mtime: entry.modifyTime || 0,
        });
      }
    }
  } catch {
    // Folder may not exist yet on remote server
  }

  return out;
}

export async function uploadImageToStorage(
  buffer: Buffer,
  folder: "admin" | "seo",
  filename: string
): Promise<{ url: string; storage: "sftp" | "local" }> {
  const cfg = getSftpStorageConfig();

  if (cfg.enabled) {
    if (/^\/home\/cpaneluser(\/|$)/i.test(cfg.remoteDir)) {
      throw new Error(
        "WHM_SFTP_REMOTE_DIR still uses the placeholder '/home/cpaneluser'. Replace it with 'public_html/uploads' (relative to your SFTP home) or '/home/<your-actual-cpanel-user>/public_html/uploads'."
      );
    }

    const remoteFolder = joinRemotePath(cfg.remoteDir, folder);
    const remotePath = joinRemotePath(remoteFolder, filename);

    await withSftpClient(cfg, async (client) => {
      await ensureRemoteDir(client, remoteFolder);
      await client.put(buffer, remotePath);
    });

    return {
      url: `${cfg.publicBaseUrl}/${folder}/${filename}`,
      storage: "sftp",
    };
  }

  const targetDir = path.join(process.cwd(), "public", "wp-content", "uploads", folder);
  await fs.mkdir(targetDir, { recursive: true });
  await fs.writeFile(path.join(targetDir, filename), buffer);

  return {
    url: `/wp-content/uploads/${folder}/${filename}`,
    storage: "local",
  };
}

export async function listStorageImages(limit = 120): Promise<string[]> {
  const cfg = getSftpStorageConfig();
  const remoteFound: Array<{ url: string; mtime: number }> = [];

  if (cfg.enabled) {
    try {
      const list = await withSftpClient(cfg, (client) =>
        collectSftpImages(client, cfg.remoteDir, cfg.publicBaseUrl)
      );
      remoteFound.push(...list);
    } catch {
      // Keep local library available even if SFTP is temporarily unreachable
    }
  }

  const publicRoot = path.join(process.cwd(), "public");
  const uploadsRoot = path.join(publicRoot, "wp-content", "uploads");
  const localFound: Array<{ url: string; mtime: number }> = [];
  await collectLocalImages(uploadsRoot, publicRoot, localFound);

  remoteFound.sort((a, b) => b.mtime - a.mtime);
  localFound.sort((a, b) => {
    const aCustom = a.url.includes("/uploads/seo/") || a.url.includes("/uploads/admin/") ? 1 : 0;
    const bCustom = b.url.includes("/uploads/seo/") || b.url.includes("/uploads/admin/") ? 1 : 0;
    if (aCustom !== bCustom) return bCustom - aCustom;
    return b.mtime - a.mtime;
  });

  const merged = [...remoteFound, ...localFound].map((item) => item.url);
  const unique = Array.from(new Set(merged));
  return unique.slice(0, limit);
}

export async function getStorageStatus(): Promise<StorageStatus> {
  const cfg = getSftpStorageConfig();
  if (!cfg.enabled) {
    const partial = Boolean(
      cfg.host || cfg.username || cfg.remoteDir || cfg.publicBaseUrl
    );
    return {
      mode: "local",
      connected: true,
      error:
        process.env.WHM_SFTP_ENABLED === "false"
          ? "Disabled via WHM_SFTP_ENABLED=false"
          : partial
            ? "Incomplete WHM_SFTP_* env vars; using local public/wp-content/uploads/"
            : undefined,
    };
  }

  try {
    await withSftpClient(cfg, async (client) => {
      await ensureRemoteDir(client, cfg.remoteDir);
    });
    return {
      mode: "sftp",
      connected: true,
      host: cfg.host,
      port: cfg.port,
      remoteDir: cfg.remoteDir,
      publicBaseUrl: cfg.publicBaseUrl,
    };
  } catch (err) {
    return {
      mode: "sftp",
      connected: false,
      host: cfg.host,
      port: cfg.port,
      remoteDir: cfg.remoteDir,
      publicBaseUrl: cfg.publicBaseUrl,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
