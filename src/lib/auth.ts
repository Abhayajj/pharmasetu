import crypto from "crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import type { UserRole } from "./types";

const ACCESS_COOKIE = "ps_access_token";
const REFRESH_COOKIE = "ps_refresh_token";

function resolveSecret(envKey: "JWT_SECRET" | "JWT_REFRESH_SECRET", devFallback: string): string {
  const val = process.env[envKey]?.trim();
  if (val && val.length >= 16) return val;
  if (process.env.VERCEL_ENV === "production") {
    throw new Error(`${envKey} must be set (min 16 chars) in production.`);
  }
  return devFallback;
}

function getJwtSecret(): string {
  return resolveSecret(
    "JWT_SECRET",
    "pharmasetu-dev-jwt-secret-change-in-production-2026"
  );
}

function getJwtRefreshSecret(): string {
  return resolveSecret(
    "JWT_REFRESH_SECRET",
    "pharmasetu-dev-refresh-secret-change-in-production-2026"
  );
}

export function hashOpaqueToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export interface SessionPayload {
  sub: string; // userId
  email: string;
  name: string;
  role: UserRole;
  pharmacyId?: string;
  type: "access" | "refresh";
  iat: number;
  exp: number;
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(input: string): string {
  const padded = input + "=".repeat((4 - (input.length % 4)) % 4);
  return Buffer.from(padded.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString(
    "utf8"
  );
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function signJwt(
  payload: Omit<SessionPayload, "iat" | "exp">,
  expiresInSeconds: number,
  secret: string
): string {
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const now = Math.floor(Date.now() / 1000);
  const body = base64UrlEncode(
    JSON.stringify({
      ...payload,
      iat: now,
      exp: now + expiresInSeconds,
    })
  );
  const data = `${header}.${body}`;
  const signature = crypto
    .createHmac("sha256", secret)
    .update(data)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  return `${data}.${signature}`;
}

export function verifyJwt(token: string, secret: string): SessionPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [header, body, sig] = parts;
    const data = `${header}.${body}`;
    const expectedSig = crypto
      .createHmac("sha256", secret)
      .update(data)
      .digest("base64")
      .replace(/=/g, "")
      .replace(/\+/g, "-")
      .replace(/\//g, "_");
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;
    const parsed = JSON.parse(base64UrlDecode(body)) as SessionPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function issueAuthTokens(user: {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  pharmacyId?: string;
}) {
  const base = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    pharmacyId: user.pharmacyId,
  };
  // Access token: 2 hours, Refresh token: 7 days
  const accessToken = signJwt({ ...base, type: "access" }, 60 * 60 * 2, getJwtSecret());
  const refreshToken = signJwt(
    { ...base, type: "refresh" },
    60 * 60 * 24 * 7,
    getJwtRefreshSecret()
  );
  return { accessToken, refreshToken };
}

export function attachAuthCookies(
  res: NextResponse,
  tokens: { accessToken: string; refreshToken: string }
) {
  const secure =
    process.env.VERCEL === "1" ||
    process.env.FORCE_SECURE_COOKIES === "true" ||
    (process.env.NODE_ENV === "production" &&
      (process.env.NEXT_PUBLIC_APP_URL || "").startsWith("https://"));
  res.cookies.set(ACCESS_COOKIE, tokens.accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 60 * 60 * 2,
  });
  res.cookies.set(REFRESH_COOKIE, tokens.refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearAuthCookies(res: NextResponse) {
  res.cookies.set(ACCESS_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  res.cookies.set(REFRESH_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const access = store.get(ACCESS_COOKIE)?.value;
  if (access) {
    const verified = verifyJwt(access, getJwtSecret());
    if (verified && verified.type === "access") return verified;
  }
  const refresh = store.get(REFRESH_COOKIE)?.value;
  if (refresh) {
    const verified = verifyJwt(refresh, getJwtRefreshSecret());
    if (verified && verified.type === "refresh") return verified;
  }
  return null;
}

export function canAccessPharmacy(
  session: SessionPayload | null,
  pharmacyId: string
): boolean {
  if (!session) return false;
  if (session.role === "super_admin") return true;
  return session.role === "owner" && session.pharmacyId === pharmacyId;
}
