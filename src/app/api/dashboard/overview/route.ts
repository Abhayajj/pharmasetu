import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { loadStore } from "@/lib/store";
import { computeWebsiteReadiness } from "@/lib/readiness";

export async function GET() {
  const session = await getSession();
  if (!session || !session.pharmacyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await loadStore();
  const pharmacy = db.pharmacies.find((p) => p.id === session.pharmacyId);
  if (!pharmacy) {
    return NextResponse.json({ error: "Pharmacy not found" }, { status: 404 });
  }

  const licences = db.licences.filter((l) => l.pharmacyId === pharmacy.id);
  const pharmacists = db.pharmacists.filter((p) => p.pharmacyId === pharmacy.id);
  const inventory = db.inventory.filter((i) => i.pharmacyId === pharmacy.id);
  const hospitalPricing = db.hospitalPricing.filter(
    (h) => h.pharmacyId === pharmacy.id
  );
  const stockHistory = db.stockHistory
    .filter((h) => h.pharmacyId === pharmacy.id)
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
  const subscription =
    db.subscriptions.find((s) => s.pharmacyId === pharmacy.id) ?? null;
  const payments = db.payments
    .filter((p) => p.pharmacyId === pharmacy.id)
    .sort((a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime());
  const notifications = db.notifications
    .filter((n) => n.pharmacyId === pharmacy.id || n.pharmacyId === null)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  const auditLogs = db.auditLogs
    .filter((a) => a.pharmacyId === pharmacy.id)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 20);

  const readiness = computeWebsiteReadiness({
    pharmacy,
    licences,
    pharmacists,
    inventory,
    hospitalPricing,
  });

  const stockBreakdown = [
    {
      name: "Available",
      value: inventory.filter((i) => i.availability === "available").length,
      color: "#128160",
    },
    {
      name: "Low Stock",
      value: inventory.filter((i) => i.availability === "low_stock").length,
      color: "#f59e0b",
    },
    {
      name: "Unavailable",
      value: inventory.filter((i) => i.availability === "unavailable").length,
      color: "#ef4444",
    },
  ];

  return NextResponse.json({
    pharmacy,
    licences,
    pharmacists,
    inventoryCount: inventory.length,
    stockBreakdown,
    readiness,
    stockHistory,
    subscription,
    payments,
    notifications,
    auditLogs,
  });
}
