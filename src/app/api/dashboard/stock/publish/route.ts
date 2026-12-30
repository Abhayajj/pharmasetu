import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { mutateStore } from "@/lib/store";
import { createId } from "@/lib/utils";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.pharmacyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const notes = typeof body?.notes === "string" ? body.notes.slice(0, 280) : "Weekly stock review published.";
  const nowIso = new Date().toISOString();

  const entry = await mutateStore((db) => {
    const pharmacy = db.pharmacies.find((p) => p.id === session.pharmacyId);
    if (!pharmacy) return null;
    const inv = db.inventory.filter((i) => i.pharmacyId === pharmacy.id);

    pharmacy.lastStockUpdatedAt = nowIso;
    pharmacy.updatedAt = nowIso;

    const record = {
      id: createId("sh"),
      pharmacyId: pharmacy.id,
      publishedAt: nowIso,
      updatedBy: session.name,
      totalItems: inv.length,
      availableItems: inv.filter((i) => i.availability === "available").length,
      lowStockItems: inv.filter((i) => i.availability === "low_stock").length,
      unavailableItems: inv.filter((i) => i.availability === "unavailable").length,
      notes,
      status: "published" as const,
      source: "manual" as const,
    };
    db.stockHistory.push(record);

    // Auto-resolve unread weekly reminder notifications
    db.notifications.forEach((n) => {
      if (n.pharmacyId === pharmacy.id && n.type === "weekly_reminder") {
        n.isRead = true;
      }
    });

    db.auditLogs.push({
      id: createId("aud"),
      pharmacyId: pharmacy.id,
      actorUserId: session.sub,
      actorName: session.name,
      actorRole: session.role,
      action: "STOCK_PUBLISHED",
      details: `Published weekly stock update (${record.totalItems} items: ${record.availableItems} available).`,
      createdAt: nowIso,
    });

    return record;
  });

  if (!entry) {
    return NextResponse.json({ error: "Pharmacy not found" }, { status: 404 });
  }
  return NextResponse.json({ entry });
}
