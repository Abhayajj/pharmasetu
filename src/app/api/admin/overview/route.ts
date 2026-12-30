import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { loadStore } from "@/lib/store";
import { computeWebsiteReadiness } from "@/lib/readiness";
import { daysSince } from "@/lib/utils";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const db = await loadStore();
  const pharmacies = db.pharmacies.map((p) => {
    const licences = db.licences.filter((l) => l.pharmacyId === p.id);
    const pharmacists = db.pharmacists.filter((ph) => ph.pharmacyId === p.id);
    const inventory = db.inventory.filter((i) => i.pharmacyId === p.id);
    const hospitalPricing = db.hospitalPricing.filter((h) => h.pharmacyId === p.id);
    const subscription = db.subscriptions.find((s) => s.pharmacyId === p.id) ?? null;
    const readiness = computeWebsiteReadiness({
      pharmacy: p,
      licences,
      pharmacists,
      inventory,
      hospitalPricing,
    });
    const days = daysSince(p.lastStockUpdatedAt);
    return {
      ...p,
      licenceCount: licences.length,
      pharmacistName: pharmacists[0]?.fullName ?? "—",
      pharmacistRegNo: pharmacists[0]?.registrationNumber ?? "—",
      inventoryCount: inventory.length,
      hospitalPricingCount: hospitalPricing.length,
      subscription,
      readinessScore: readiness.score,
      daysSinceStockUpdate: days,
      stockOverdue: days === null || days > 7,
    };
  });

  const activeSubs = db.subscriptions.filter((s) => s.status === "active" || s.status === "trial");
  const mrr = activeSubs.reduce((sum, s) => sum + s.monthlyPriceINR, 0);
  const totalRevenue = db.payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + p.amountINR, 0);

  const planDistribution = ["basic", "professional", "premium"].map((tier) => ({
    plan: tier[0].toUpperCase() + tier.slice(1),
    count: db.subscriptions.filter((s) => s.plan === tier).length,
    mrr: db.subscriptions
      .filter((s) => s.plan === tier)
      .reduce((sum, s) => sum + s.monthlyPriceINR, 0),
  }));

  const typeDistribution = [
    { name: "Retail", value: pharmacies.filter((p) => p.type === "retail").length },
    { name: "Hospital", value: pharmacies.filter((p) => p.type === "hospital").length },
  ];

  const stockFreshness = [
    { name: "Updated (≤7d)", value: pharmacies.filter((p) => !p.stockOverdue).length },
    { name: "Overdue (>7d)", value: pharmacies.filter((p) => p.stockOverdue).length },
  ];

  return NextResponse.json({
    metrics: {
      totalPharmacies: pharmacies.length,
      activePharmacies: pharmacies.filter((p) => p.status === "active").length,
      pendingReview: pharmacies.filter((p) => p.verificationStatus === "pending_review").length,
      overdueStockCount: pharmacies.filter((p) => p.stockOverdue).length,
      hospitalCount: pharmacies.filter((p) => p.type === "hospital").length,
      mrr,
      totalRevenue,
    },
    pharmacies,
    planDistribution,
    typeDistribution,
    stockFreshness,
    payments: [...db.payments].sort(
      (a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime()
    ),
    notifications: [...db.notifications].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),
    auditLogs: [...db.auditLogs]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 40),
  });
}
