import { NextRequest, NextResponse } from "next/server";
import { clearAuthCookies, getSession } from "@/lib/auth";
import { mutateStore } from "@/lib/store";
import { createId } from "@/lib/utils";

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session?.pharmacyId || session.role !== "owner") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  if (body?.confirmation !== "DELETE") {
    return NextResponse.json(
      { error: 'Please type "DELETE" to confirm permanent account removal.' },
      { status: 400 }
    );
  }

  const pid = session.pharmacyId;
  const uid = session.sub;
  const nowIso = new Date().toISOString();

  await mutateStore((db) => {
    db.pharmacies = db.pharmacies.filter((p) => p.id !== pid);
    db.licences = db.licences.filter((l) => l.pharmacyId !== pid);
    db.pharmacists = db.pharmacists.filter((p) => p.pharmacyId !== pid);
    db.medicines = db.medicines.filter((m) => m.pharmacyId !== pid);
    db.inventory = db.inventory.filter((i) => i.pharmacyId !== pid);
    db.hospitalPricing = db.hospitalPricing.filter((h) => h.pharmacyId !== pid);
    db.stockHistory = db.stockHistory.filter((s) => s.pharmacyId !== pid);
    db.notifications = db.notifications.filter((n) => n.pharmacyId !== pid);
    db.subscriptions = db.subscriptions.filter((s) => s.pharmacyId !== pid);
    db.users = db.users.filter((u) => u.id !== uid);
    // Keep minimal anonymized statutory payment ledger only if already paid
    db.payments = db.payments.filter((p) => p.pharmacyId !== pid || p.status === "paid");

    db.auditLogs.push({
      id: createId("aud"),
      actorUserId: "dpdp_erasure",
      actorName: "Account Owner (Erased)",
      actorRole: "owner",
      action: "DPDP_ACCOUNT_DELETED",
      details: `Pharmacy ${pid} and owner account permanently deleted upon owner request.`,
      createdAt: nowIso,
    });
  });

  const res = NextResponse.json({ ok: true });
  clearAuthCookies(res);
  return res;
}
