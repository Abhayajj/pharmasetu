/**
 * Shared input & URL safety validators to prevent XSS, open redirects, and bad uploads.
 */

const ALLOWED_IMAGE_DATA_PREFIXES = [
  "data:image/png;base64,",
  "data:image/jpeg;base64,",
  "data:image/jpg;base64,",
  "data:image/webp;base64,",
  "data:image/gif;base64,",
];

export const MAX_IMAGE_DATA_URL_LENGTH = 2_200_000; // ~1.5 MB binary

export function isSafeImageUrl(value: string | undefined | null): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.length > MAX_IMAGE_DATA_URL_LENGTH) return false;
  if (trimmed.startsWith("/")) return !trimmed.startsWith("//");
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }
  const lower = trimmed.toLowerCase();
  return ALLOWED_IMAGE_DATA_PREFIXES.some((prefix) => lower.startsWith(prefix));
}

export function isSafeHttpUrl(value: string | undefined | null): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function getClientIpHint(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim().slice(0, 45);
  return (headers.get("x-real-ip") || "unknown").slice(0, 45);
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "***";
  const prefix = local.slice(0, Math.min(2, local.length));
  return `${prefix}***@${domain}`;
}
