import type {
  HospitalPricingItem,
  InventoryItem,
  Licence,
  Pharmacist,
  Pharmacy,
  ReadinessCheckItem,
  WebsiteReadinessReport,
} from "./types";
import { daysSince } from "./utils";

export function computeWebsiteReadiness(params: {
  pharmacy: Pharmacy;
  licences: Licence[];
  pharmacists: Pharmacist[];
  inventory: InventoryItem[];
  hospitalPricing: HospitalPricingItem[];
}): WebsiteReadinessReport {
  const { pharmacy, licences, pharmacists, inventory, hospitalPricing } = params;
  const primaryPharmacist =
    pharmacists.find((p) => p.isPrimary) ?? pharmacists[0] ?? null;

  const days = daysSince(pharmacy.lastStockUpdatedAt);
  const stockOverdue = days === null || days > 7;

  const items: ReadinessCheckItem[] = [
    {
      key: "pharmacy_info",
      label: "Pharmacy Information",
      detail:
        pharmacy.name && pharmacy.address && pharmacy.licenceHolderName
          ? `${pharmacy.name}, ${pharmacy.city}`
          : "Complete pharmacy name, licence holder, and premises address.",
      complete: Boolean(
        pharmacy.name.trim() &&
          pharmacy.address.trim() &&
          pharmacy.licenceHolderName.trim()
      ),
      href: "/dashboard/profile",
      mandatoryScope: "retail",
    },
    {
      key: "drug_licences",
      label: "Drug Licence Details",
      detail:
        licences.length > 0
          ? `${licences.length} licence form(s) published`
          : "Add valid Form 20 / Form 21 or applicable licence numbers.",
      complete: licences.length > 0 && licences.every((l) => Boolean(l.licenceNumber)),
      href: "/dashboard/licences",
      mandatoryScope: "retail",
    },
    {
      key: "pharmacist_info",
      label: "Pharmacist Information",
      detail:
        primaryPharmacist && primaryPharmacist.registrationNumber
          ? `${primaryPharmacist.fullName} (${primaryPharmacist.registrationNumber})`
          : "Add appointed pharmacist name and State Pharmacy Council registration number.",
      complete: Boolean(
        primaryPharmacist?.fullName?.trim() &&
          primaryPharmacist?.registrationNumber?.trim()
      ),
      href: "/dashboard/pharmacist",
      mandatoryScope: "retail",
    },
    {
      key: "pharmacist_photo",
      label: "Pharmacist Photograph & Consent",
      detail:
        primaryPharmacist?.photoUrl && primaryPharmacist?.photoConsentGiven
          ? "Photo uploaded with publication consent recorded"
          : "Upload appointed pharmacist photo and record publication consent.",
      complete: Boolean(
        primaryPharmacist?.photoUrl && primaryPharmacist?.photoConsentGiven
      ),
      href: "/dashboard/pharmacist",
      mandatoryScope: "retail",
    },
    {
      key: "weekly_stock",
      label: "Weekly Stock Disclosure",
      detail:
        inventory.length === 0
          ? "No medicines published yet. Add stock or upload Excel."
          : stockOverdue
          ? `Last updated ${days} days ago (weekly refresh recommended).`
          : `Updated ${days === 0 ? "today" : `${days} day(s) ago`} (${inventory.length} items).`,
      complete: inventory.length > 0 && !stockOverdue,
      href: "/dashboard/inventory",
      mandatoryScope: "retail",
    },
    {
      key: "public_website",
      label: "Public Website Active",
      detail:
        pharmacy.status === "active"
          ? `Publicly accessible at /${pharmacy.slug} (no login required)`
          : `Status: ${pharmacy.status}`,
      complete: pharmacy.status === "active",
      href: `/${pharmacy.slug}`,
      mandatoryScope: "retail",
    },
    {
      key: "qr_code",
      label: "QR Code & Counter Display",
      detail: pharmacy.qrGeneratedAt
        ? "Permanent QR code generated and printable poster ready"
        : "Generate QR code and print counter display poster.",
      complete: Boolean(pharmacy.qrGeneratedAt),
      href: "/dashboard/qr",
      mandatoryScope: "retail",
    },
  ];

  if (pharmacy.type === "hospital") {
    const completePtrPtc =
      hospitalPricing.length > 0 &&
      hospitalPricing.every((h) => h.ptr > 0 && h.ptc > 0 && h.genericName && h.manufacturer);
    items.push({
      key: "hospital_ptr_ptc",
      label: "Hospital PTR / PTC Pricing",
      detail: completePtrPtc
        ? `${hospitalPricing.length} medicine(s) published with Manufacturer, Brand, Generic, PTR & PTC`
        : "Publish PTR (purchase price) and PTC (patient price) for hospital pharmacy transparency.",
      complete: completePtrPtc,
      href: "/dashboard/inventory",
      mandatoryScope: "hospital",
    });
  }

  const completedCount = items.filter((i) => i.complete).length;
  const score = Math.round((completedCount / items.length) * 100);

  return {
    score,
    completedCount,
    totalCount: items.length,
    daysSinceStockUpdate: days,
    stockOverdue,
    items,
  };
}
