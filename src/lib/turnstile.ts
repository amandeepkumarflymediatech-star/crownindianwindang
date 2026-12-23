import { getCmsSiteSettings } from "./cms-store";

export interface PublicTurnstileConfig {
  enabled: boolean;
  siteKey: string;
  theme: "auto" | "light" | "dark";
}

export interface ServerTurnstileConfig extends PublicTurnstileConfig {
  secretKey: string;
}

export async function getTurnstileConfig(): Promise<ServerTurnstileConfig> {
  const settings = await getCmsSiteSettings();
  const cms = settings.turnstile;

  const siteKey =
    cms?.siteKey?.trim() || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";
  const secretKey =
    cms?.secretKey?.trim() || process.env.TURNSTILE_SECRET_KEY?.trim() || "";
  const theme = cms?.theme || "auto";

  // Enable when explicitly enabled with keys, OR if env keys exist while CMS hasn't disabled it
  const hasKeys = Boolean(siteKey && secretKey);
  const envAutoEnable =
    !cms?.siteKey?.trim() &&
    !cms?.secretKey?.trim() &&
    Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && process.env.TURNSTILE_SECRET_KEY);

  const enabled = hasKeys && (Boolean(cms?.enabled) || envAutoEnable);

  return {
    enabled,
    siteKey,
    secretKey,
    theme,
  };
}

export async function getPublicTurnstileConfig(): Promise<PublicTurnstileConfig> {
  const { enabled, siteKey, theme } = await getTurnstileConfig();
  return { enabled, siteKey, theme };
}

export async function verifyTurnstileToken(
  token: string,
  remoteIp?: string
): Promise<{ ok: boolean; errorCodes?: string[] }> {
  const { enabled, secretKey } = await getTurnstileConfig();
  if (!enabled) {
    return { ok: true };
  }
  if (!token.trim()) {
    return { ok: false, errorCodes: ["missing-input-response"] };
  }

  const formData = new URLSearchParams();
  formData.set("secret", secretKey);
  formData.set("response", token.trim());
  if (remoteIp) {
    formData.set("remoteip", remoteIp);
  }

  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: formData.toString(),
    cache: "no-store",
  });

  if (!res.ok) {
    return { ok: false, errorCodes: ["verification-request-failed"] };
  }

  const data = (await res.json()) as {
    success?: boolean;
    "error-codes"?: string[];
  };

  return {
    ok: data.success === true,
    errorCodes: data["error-codes"],
  };
}
