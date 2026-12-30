import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { mutateStore } from "@/lib/store";
import { createId } from "@/lib/utils";

const notifySchema = z.object({
  pharmacyId: z.string().nullable(),
  title: z.string().min(3).max(120),
  message: z.string().min(5).max(400),
  type: z
    .enum(["weekly_reminder", "licence_alert", "verification", "system"])
    .default("weekly_reminder"),
});

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json();
  const parsed = notifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid notification payload." }, { status: 400 });
  }
  const nowIso = new Date().toISOString();
  const created = await mutateStore((db) => {
    if (parsed.data.pharmacyId === null) {
      const batch = db.pharmacies.map((pharmacy) => {
        const n = {
          id: createId("ntf"),
          pharmacyId: pharmacy.id,
          title: parsed.data.title,
          message: parsed.data.message,
          type: parsed.data.type,
          isRead: false,
          createdAt: nowIso,
        };
        db.notifications.push(n);
        return n;
      });
      db.auditLogs.push({
        id: createId("aud"),
        actorUserId: session.sub,
        actorName: session.name,
        actorRole: session.role,
        action: "BROADCAST_NOTIFICATION_SENT",
        details: `Broadcast "${parsed.data.title}" (${parsed.data.type}) to ${batch.length} pharmacies.`,
        createdAt: nowIso,
      });
      return batch[0] ?? null;
    }

    const n = {
      id: createId("ntf"),
      ...parsed.data,
      isRead: false,
      createdAt: nowIso,
    };
    db.notifications.push(n);
    db.auditLogs.push({
      id: createId("aud"),
      pharmacyId: parsed.data.pharmacyId ?? undefined,
      actorUserId: session.sub,
      actorName: session.name,
      actorRole: session.role,
      action: "NOTIFICATION_SENT",
      details: `Sent "${n.title}" (${n.type}).`,
      createdAt: nowIso,
    });
    return n;
  });
  return NextResponse.json({ notification: created }, { status: 201 });
}
