import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { loadStore } from "@/lib/store";

export async function GET() {
  const session = await getSession();
  if (!session?.pharmacyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await loadStore();
  const pid = session.pharmacyId;
  const user = db.users.find((u) => u.id === session.sub);
  const pharmacy = db.pharmacies.find((p) => p.id === pid);
  if (!pharmacy) {
    return NextResponse.json({ error: "Pharmacy not found" }, { status: 404 });
  }

  const exportPayload = {
    exportedAt: new Date().toISOString(),
    dpdpNotice: "Complete personal & pharmacy data export under DPDP Act, 2023.",
    account: user
      ? {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          consentRecord: user.consentRecord ?? null,
          createdAt: user.createdAt,
        }
      : null,
    pharmacy,
    licences: db.licences.filter((l) => l.pharmacyId === pid),
    pharmacists: db.pharmacists.filter((p) => p.pharmacyId === pid),
    medicines: db.medicines.filter((m) => m.pharmacyId === pid),
    inventory: db.inventory.filter((i) => i.pharmacyId === pid),
    hospitalPricing: db.hospitalPricing.filter((h) => h.pharmacyId === pid),
    stockHistory: db.stockHistory.filter((s) => s.pharmacyId === pid),
    subscriptions: db.subscriptions.filter((s) => s.pharmacyId === pid),
    payments: db.payments.filter((p) => p.pharmacyId === pid),
    notifications: db.notifications.filter((n) => n.pharmacyId === pid),
    auditLogs: db.auditLogs.filter((a) => a.pharmacyId === pid),
  };

  return new NextResponse(JSON.stringify(exportPayload, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="${pharmacy.slug}-dpdp-data-export.json"`,
    },
  });
}
