/**
 * Central business & compliance configuration for PharmaSetu.
 * Update these defaults (or set the matching environment variables on Vercel)
 * once your MSME / GST / business address details are finalized.
 */

export const CONSENT_VERSION = "2026-12-v1";

export const BUSINESS_CONFIG = {
  brandName: process.env.BUSINESS_BRAND_NAME || "PharmaSetu",
  legalOwnerName: process.env.BUSINESS_LEGAL_NAME || "Abhay Gupta",
  entityType: process.env.BUSINESS_ENTITY_TYPE || "Individual / Sole Proprietorship",
  tagline: "UP Pharmacy Public Disclosure & QR Website Platform",
  address:
    process.env.BUSINESS_ADDRESS ||
    "Lucknow, Uttar Pradesh, India (update full registered address before commercial launch)",
  city: process.env.BUSINESS_CITY || "Lucknow",
  state: process.env.BUSINESS_STATE || "Uttar Pradesh",
  stateCode: process.env.BUSINESS_STATE_CODE || "09",
  country: "India",
  supportEmail: process.env.BUSINESS_SUPPORT_EMAIL || "support@pharmasetu.in",
  supportPhone: process.env.BUSINESS_SUPPORT_PHONE || "+91 90000 00000",
  grievanceOfficerName: process.env.GRIEVANCE_OFFICER_NAME || "Abhay Gupta",
  grievanceEmail: process.env.GRIEVANCE_OFFICER_EMAIL || "grievance@pharmasetu.in",
  grievanceResponseHours: "48 hours",
  grievanceResolutionDays: "15 days",
  /** Set GSTIN once GST-registered (optional for sole proprietors below ₹20L threshold) */
  gstin: process.env.BUSINESS_GSTIN || "",
  /** GST percentage applied to SaaS invoices (0 when not GST-registered, 18 when GST-registered) */
  gstRatePercent: (() => {
    const raw = Number(process.env.BUSINESS_GST_RATE ?? "0");
    return Number.isFinite(raw) && raw >= 0 && raw <= 28 ? raw : 0;
  })(),
  /** One-time commercial setup fee (INR) */
  setupFeeINR: 999,
  /** Jurisdiction for legal disputes */
  jurisdictionCity: "Lucknow, Uttar Pradesh, India",
  lastPolicyUpdate: "30 December 2026",
} as const;

export function isDemoAccountsEnabled(): boolean {
  // Demo quick-login buttons are enabled only outside strict production OR when explicitly opted in.
  if (process.env.ENABLE_DEMO_ACCOUNTS === "true") return true;
  if (process.env.ENABLE_DEMO_ACCOUNTS === "false") return false;
  return process.env.VERCEL_ENV !== "production";
}

export function isProductionRuntime(): boolean {
  return process.env.NODE_ENV === "production";
}
