import { NextResponse } from "next/server";
import { loadStore } from "@/lib/store";

export async function GET() {
  const db = await loadStore();
  const list = db.pharmacies
    .filter((p) => p.status === "active")
    .map((p) => {
      const licences = db.licences
        .filter((l) => l.pharmacyId === p.id)
        .map((l) => ({ formType: l.formType, licenceNumber: l.licenceNumber }));
      const primaryPharmacist = db.pharmacists.find(
        (ph) => ph.pharmacyId === p.id && ph.isPrimary
      );
      const itemCount = db.inventory.filter((i) => i.pharmacyId === p.id).length;
      return {
        id: p.id,
        slug: p.slug,
        name: p.name,
        type: p.type,
        city: p.city,
        district: p.district,
        address: p.address,
        verificationStatus: p.verificationStatus,
        lastStockUpdatedAt: p.lastStockUpdatedAt,
        licences,
        pharmacistName: primaryPharmacist?.fullName ?? null,
        itemCount,
      };
    });
  return NextResponse.json({ pharmacies: list });
}
