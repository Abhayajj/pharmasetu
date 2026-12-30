import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hashOpaqueToken, hashPassword } from "@/lib/auth";
import { mutateStore } from "@/lib/store";
import { createId } from "@/lib/utils";

const schema = z.object({
  token: z.string().min(20),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      const msg =
        Object.values(parsed.error.flatten().fieldErrors).flat()[0] ||
        "Invalid reset request.";
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    const tokenHash = hashOpaqueToken(parsed.data.token);
    const nowIso = new Date().toISOString();

    const updated = await mutateStore((db) => {
      const tokens = db.passwordResetTokens ?? [];
      const record = tokens.find(
        (t) =>
          t.tokenHash === tokenHash &&
          !t.usedAt &&
          new Date(t.expiresAt).getTime() > Date.now()
      );
      if (!record) return false;

      const user = db.users.find((u) => u.id === record.userId);
      if (!user) return false;

      user.passwordHash = hashPassword(parsed.data.password);
      user.updatedAt = nowIso;
      record.usedAt = nowIso;

      db.auditLogs.push({
        id: createId("aud"),
        pharmacyId: user.pharmacyId,
        actorUserId: user.id,
        actorName: user.name,
        actorRole: user.role,
        action: "PASSWORD_RESET",
        details: "Password reset completed via email token.",
        createdAt: nowIso,
      });
      return true;
    });

    if (!updated) {
      return NextResponse.json(
        { error: "This reset link is invalid or has expired." },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to reset password." },
      { status: 500 }
    );
  }
}
