import { loadStore } from "./store";
import type {
  DatabaseSchema,
  HospitalPricingItem,
  Pharmacy,
  PublicLicence,
  PublicPharmacist,
  PublicStockRow,
  StockHistoryEntry,
} from "./types";

export interface PublicPharmacyBundle {
  pharmacy: Pharmacy;
  licences: PublicLicence[];
  pharmacists: PublicPharmacist[];
  primaryPharmacist: PublicPharmacist | null;
  stockRows: PublicStockRow[];
  hospitalPricing: HospitalPricingItem[];
  stockHistory: StockHistoryEntry[];
  stats: {
    totalMedicines: number;
    availableCount: number;
    lowStockCount: number;
    unavailableCount: number;
  };
}

/**
 * Loads ONLY public-safe information for a pharmacy's public website.
 * Never returns privateDocRef, privateCertificateRef, passwords, or internal tokens.
 */
export function buildPublicPharmacyBundle(
  db: DatabaseSchema,
  slug: string
): PublicPharmacyBundle | null {
  const pharmacy = db.pharmacies.find(
    (p) => p.slug.toLowerCase() === slug.toLowerCase()
  );
  if (!pharmacy) return null;

  const licences: PublicLicence[] = db.licences
    .filter((l) => l.pharmacyId === pharmacy.id)
    .map(({ privateDocRef: _private, ...pub }) => pub);

  const pharmacists: PublicPharmacist[] = db.pharmacists
    .filter((p) => p.pharmacyId === pharmacy.id)
    .map(({ privateCertificateRef: _private, ...pub }) => ({
      ...pub,
      // Enforce photo consent before exposing photo publicly
      photoUrl: pub.photoConsentGiven ? pub.photoUrl : undefined,
    }));

  const primaryPharmacist =
    pharmacists.find((p) => p.isPrimary) ?? pharmacists[0] ?? null;

  const medMap = new Map(
    db.medicines
      .filter((m) => m.pharmacyId === pharmacy.id)
      .map((m) => [m.id, m])
  );

  // Only expose PTR/PTC for hospital pharmacies
  const isHospital = pharmacy.type === "hospital";
  const hospitalPricing = isHospital
    ? db.hospitalPricing.filter((hp) => hp.pharmacyId === pharmacy.id)
    : [];
  const hpMap = new Map(hospitalPricing.map((hp) => [hp.medicineId, hp]));

  const stockRows: PublicStockRow[] = db.inventory
    .filter((inv) => inv.pharmacyId === pharmacy.id)
    .map((inv) => {
      const med = medMap.get(inv.medicineId);
      const hp = isHospital ? hpMap.get(inv.medicineId) : undefined;
      return {
        inventoryId: inv.id,
        medicineId: inv.medicineId,
        name: med?.name ?? "Unknown Medicine",
        brandName: med?.brandName ?? "—",
        genericName: med?.genericName ?? "—",
        manufacturer: med?.manufacturer ?? "—",
        strength: med?.strength ?? "—",
        packSize: med?.packSize ?? "—",
        category: med?.category ?? "General",
        mrp: inv.mrp,
        availability: inv.availability,
        quantity: inv.quantity,
        lastUpdatedAt: inv.lastUpdatedAt,
        ...(isHospital && hp ? { ptr: hp.ptr, ptc: hp.ptc } : {}),
      };
    })
    .sort((a, b) => a.brandName.localeCompare(b.brandName));

  const stockHistory = db.stockHistory
    .filter((h) => h.pharmacyId === pharmacy.id)
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );

  return {
    pharmacy,
    licences,
    pharmacists,
    primaryPharmacist,
    stockRows,
    hospitalPricing,
    stockHistory,
    stats: {
      totalMedicines: stockRows.length,
      availableCount: stockRows.filter((r) => r.availability === "available")
        .length,
      lowStockCount: stockRows.filter((r) => r.availability === "low_stock")
        .length,
      unavailableCount: stockRows.filter((r) => r.availability === "unavailable")
        .length,
    },
  };
}

export async function getPublicPharmacyBySlug(
  slug: string
): Promise<PublicPharmacyBundle | null> {
  const db = await loadStore();
  return buildPublicPharmacyBundle(db, slug);
}
