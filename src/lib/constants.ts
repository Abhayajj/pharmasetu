import type { PlanTier } from "./types";

export const RESERVED_SLUGS = new Set([
  "api",
  "admin",
  "dashboard",
  "login",
  "register",
  "logout",
  "pricing",
  "about",
  "legal",
  "terms",
  "privacy",
  "refund-policy",
  "disclaimer",
  "contact",
  "grievance",
  "forgot-password",
  "reset-password",
  "billing",
  "checkout",
  "support",
  "docs",
  "uploads",
  "_next",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
]);

export const PLAN_CATALOG: Record<
  PlanTier,
  {
    name: string;
    priceINR: number;
    tagline: string;
    features: { label: string; included: boolean; note?: string }[];
  }
> = {
  basic: {
    name: "Basic",
    priceINR: 299,
    tagline: "Essential public compliance website for single retail stores",
    features: [
      { label: "Public Pharmacy Website", included: true },
      { label: "Permanent QR Code & Poster", included: true },
      { label: "Pharmacist Details & Photo", included: true },
      { label: "Drug Licence Disclosures", included: true },
      { label: "Medicine Catalogue", included: true },
      { label: "Weekly Stock Updates", included: true },
      { label: "Update History", included: true, note: "Basic" },
      { label: "Inventory Dashboard", included: false },
      { label: "Excel / CSV Stock Upload", included: false },
      { label: "Analytics", included: false },
      { label: "Priority Support", included: false },
    ],
  },
  professional: {
    name: "Professional",
    priceINR: 599,
    tagline: "Full inventory workflow & Excel bulk uploads for active pharmacies",
    features: [
      { label: "Public Pharmacy Website", included: true },
      { label: "Permanent QR Code & Poster", included: true },
      { label: "Pharmacist Details & Photo", included: true },
      { label: "Drug Licence Disclosures", included: true },
      { label: "Medicine Catalogue", included: true },
      { label: "Weekly Stock Updates", included: true },
      { label: "Update History", included: true, note: "Full" },
      { label: "Inventory Dashboard", included: true },
      { label: "Excel / CSV Stock Upload", included: true },
      { label: "Analytics", included: true, note: "Basic" },
      { label: "Priority Support", included: false },
    ],
  },
  premium: {
    name: "Premium",
    priceINR: 999,
    tagline: "Complete platform for high-volume stores & hospital pharmacies",
    features: [
      { label: "Public Pharmacy Website", included: true },
      { label: "Permanent QR Code & Poster", included: true },
      { label: "Pharmacist Details & Photo", included: true },
      { label: "Drug Licence Disclosures", included: true },
      { label: "Medicine Catalogue", included: true },
      { label: "Weekly Stock Updates", included: true },
      { label: "Update History", included: true, note: "Full" },
      { label: "Inventory Dashboard", included: true },
      { label: "Excel / CSV Stock Upload", included: true },
      { label: "Analytics", included: true, note: "Advanced" },
      { label: "Priority Support", included: true },
    ],
  },
};

export const OFFICIAL_SOURCES = [
  {
    title: "UP Government Official Press Release (24 November 2026)",
    description:
      "Confirms the 1 October 2026 UP FSDA directions, 1 November 2026 reported implementation date, retail disclosures, QR access, and hospital PTR/PTC price transparency.",
    url: "https://information.up.gov.in/admin/UploadDocument/OtherPress/compressed_3c9436ef-2fba-4503-9d72-81340ec9eba5.pdf#page=1",
  },
  {
    title: "Uttar Pradesh FSDA Portal",
    description:
      "Primary department portal to verify latest drug licensing circulars and district-level stock disclosure formats.",
    url: "https://fsda.up.gov.in/",
  },
  {
    title: "CDSCO (Government of India)",
    description:
      "Central Drugs Standard Control Organisation for central drug regulations and standards.",
    url: "https://cdsco.gov.in/",
  },
];

export const LEGAL_FRAMEWORK = [
  {
    law: "Drugs and Cosmetics Act, 1940",
    relevance: "Drug licensing and regulation",
  },
  {
    law: "Drugs Rules, 1945",
    relevance: "Retail pharmacy requirements & licence forms",
  },
  {
    law: "Drugs (Prices Control) Order, 2013",
    relevance: "Medicine price transparency",
  },
  {
    law: "Pharmacy Act, 1948",
    relevance: "Pharmacist registration and professional regulation",
  },
  {
    law: "Digital Personal Data Protection Act, 2023",
    relevance: "Consent & personal data protection framework",
  },
  {
    law: "Information Technology Act, 2000",
    relevance: "Relevant electronic and online publication obligations",
  },
];

export const LICENCE_FORM_OPTIONS = [
  "Form 20 (Retail Allopathic)",
  "Form 21 (Retail Schedule C & C1)",
  "Form 20B (Wholesale Allopathic)",
  "Form 21B (Wholesale Schedule C & C1)",
  "Form 20F (Restricted / Hospital)",
  "Form 20G (Other Licensed Category)",
];

export const UP_DISTRICTS = [
  "Lucknow",
  "Kanpur Nagar",
  "Varanasi",
  "Prayagraj",
  "Agra",
  "Noida (Gautam Buddha Nagar)",
  "Ghaziabad",
  "Meerut",
  "Gorakhpur",
  "Bareilly",
  "Aligarh",
  "Moradabad",
  "Jhansi",
  "Ayodhya",
  "Mathura",
];
