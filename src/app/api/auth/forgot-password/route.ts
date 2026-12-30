import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hashOpaqueToken } from "@/lib/auth";
import { sendEmail } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";
import { mutateStore } from "@/lib/store";
import { createId, getBaseUrl } from "@/lib/utils";
import { getClientIpHint } from "@/lib/validation";

const schema = z.object({
  email: z.string().email(),
});

export async function POST(req: NextRequest) {
  const ip = getClientIpHint(req.headers);
  const limit = checkRateLimit(`forgot:${ip}`, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many reset requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashOpaqueToken(rawToken);
    const nowIso = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    const matchedUser = await mutateStore((db) => {
      const user = db.users.find((u) => u.email.toLowerCase() === email);
      if (!user) return null;
      if (!db.passwordResetTokens) db.passwordResetTokens = [];
      db.passwordResetTokens.push({
        id: createId("rst"),
        userId: user.id,
        email: user.email,
        tokenHash,
        expiresAt,
        createdAt: nowIso,
      });
      return { name: user.name, email: user.email };
    });

    if (matchedUser) {
      const resetUrl = `${getBaseUrl(req.nextUrl.origin)}/reset-password?token=${rawToken}`;
      await sendEmail({
        to: matchedUser.email,
        subject: "Reset your PharmaSetu password",
        html: `<p>Hi ${matchedUser.name},</p><p>Click the link below to reset your PharmaSetu password (valid for 1 hour):</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>If you did not request this, you can safely ignore this email.</p>`,
      });
    }

    // Always return generic success message to prevent email enumeration
    return NextResponse.json({
      ok: true,
      message:
        "If an account exists for that email, a password reset link has been sent.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process password reset request." },
      { status: 500 }
    );
  }
}
