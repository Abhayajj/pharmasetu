import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { loadStore } from "@/lib/store";
import { attachAuthCookies, issueAuthTokens, verifyPassword } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIpHint } from "@/lib/validation";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(200),
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIpHint(req.headers);
    const limit = checkRateLimit(`login:${ip}`, 15, 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait a minute and try again." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
      );
    }

    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email and password." },
        { status: 400 }
      );
    }

    const db = await loadStore();
    const user = db.users.find(
      (u) => u.email.toLowerCase() === parsed.data.email.toLowerCase()
    );
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const tokens = issueAuthTokens(user);
    const pharmacy = user.pharmacyId
      ? db.pharmacies.find((p) => p.id === user.pharmacyId) ?? null
      : null;

    const res = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        pharmacyId: user.pharmacyId,
      },
      pharmacy: pharmacy
        ? { id: pharmacy.id, name: pharmacy.name, slug: pharmacy.slug, type: pharmacy.type }
        : null,
    });
    attachAuthCookies(res, tokens);
    return res;
  } catch {
    return NextResponse.json(
      { error: "Unable to process login request." },
      { status: 500 }
    );
  }
}
