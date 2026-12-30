export type UserRole = "owner" | "super_admin";
export type PharmacyType = "retail" | "hospital";
export type PharmacyStatus = "active" | "pending" | "suspended";
export type VerificationStatus =
  | "verified_internal"
  | "pending_review"
  | "changes_requested";
export type LicenceStatus =
  | "active"
  | "under_verification"
  | "expiring_soon"
  | "expired";
export type AvailabilityStatus = "available" | "low_stock" | "unavailable";
export type PlanTier = "basic" | "professional" | "premium";

export interface ConsentRecord {
  consentVersion: string;
  termsAcceptedAt: string;
  privacyAcceptedAt: string;
  accuracyDeclarationAt: string;
  noOnlineSalesAckAt: string;
  ipAddressHint?: string;
}

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: UserRole;
  pharmacyId?: string;
  consentRecord?: ConsentRecord;
  createdAt: string;
  updatedAt: string;
}

export interface Pharmacy {
  id: string;
  slug: string;
  name: string;
  type: PharmacyType;
  tagline: string;
  logoUrl?: string;
  shopPhotoUrl?: string;
  address: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  phone: string;
  whatsapp?: string;
  email: string;
  openingHours: string;
  mapsUrl?: string;
  licenceHolderName: string;
  status: PharmacyStatus;
  verificationStatus: VerificationStatus;
  qrGeneratedAt?: string;
  lastStockUpdatedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Licence {
  id: string;
  pharmacyId: string;
  formType: string; // e.g., Form 20, Form 21, Form 20B, Form 21B
  licenceNumber: string;
  holderName: string;
  issuedDate: string;
  validUntil: string;
  licensedAddress: string;
  status: LicenceStatus;
  /** Stored privately for internal verification only — NEVER exposed publicly */
  privateDocRef?: string;
  verificationStatus: VerificationStatus;
  updatedAt: string;
}

export interface Pharmacist {
  id: string;
  pharmacyId: string;
  fullName: string;
  registrationNumber: string;
  councilName: string;
  qualification: string;
  designation: string;
  photoUrl?: string;
  photoConsentGiven: boolean;
  photoConsentDate?: string;
  /** Stored privately for internal verification only — NEVER exposed publicly */
  privateCertificateRef?: string;
  verificationStatus: VerificationStatus;
  isPrimary: boolean;
  updatedAt: string;
}

export interface Medicine {
  id: string;
  pharmacyId: string;
  name: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  strength: string;
  packSize: string;
  category: string;
  updatedAt: string;
}

export interface InventoryItem {
  id: string;
  pharmacyId: string;
  medicineId: string;
  availability: AvailabilityStatus;
  quantity: number;
  mrp: number;
  batchNumber?: string;
  expiryMonth?: string;
  lastUpdatedAt: string;
  updatedBy: string;
}

export interface HospitalPricingItem {
  id: string;
  pharmacyId: string;
  medicineId: string;
  manufacturer: string;
  brandName: string;
  genericName: string;
  /** Price to Retailer — actual purchase price (INR) */
  ptr: number;
  /** Price to Consumer — selling price charged to patient (INR) */
  ptc: number;
  updatedAt: string;
  updatedBy: string;
}

export interface StockHistoryEntry {
  id: string;
  pharmacyId: string;
  publishedAt: string;
  updatedBy: string;
  totalItems: number;
  availableItems: number;
  lowStockItems: number;
  unavailableItems: number;
  notes?: string;
  status: "published";
  source: "manual" | "excel_import" | "initial_seed";
}

export interface Subscription {
  id: string;
  pharmacyId: string;
  plan: PlanTier;
  monthlyPriceINR: number;
  setupFeePaid: boolean;
  status: "active" | "trial" | "past_due" | "cancelled";
  startDate: string;
  renewsAt: string;
  billingGstin?: string;
  billingAddress?: string;
  razorpaySubscriptionId?: string;
}

export interface Payment {
  id: string;
  pharmacyId: string;
  subscriptionId: string;
  plan?: PlanTier;
  amountINR: number;
  subtotalINR?: number;
  gstRatePercent?: number;
  gstAmountINR?: number;
  includesSetupFee?: boolean;
  type: "setup" | "monthly" | "annual";
  method: string;
  status: "paid" | "pending" | "failed" | "refunded";
  paidAt: string;
  reference: string;
  invoiceNumber?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
}

export interface PasswordResetToken {
  id: string;
  userId: string;
  email: string;
  tokenHash: string;
  expiresAt: string;
  usedAt?: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  name: string;
  email: string;
  phone?: string;
  pharmacySlug?: string;
  category: "support" | "billing" | "grievance" | "dpdp_request" | "compliance";
  subject: string;
  message: string;
  status: "open" | "in_progress" | "resolved";
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  pharmacyId: string | null;
  title: string;
  message: string;
  type: "weekly_reminder" | "licence_alert" | "verification" | "system";
  isRead: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  pharmacyId?: string;
  actorUserId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  details: string;
  createdAt: string;
}

export interface DatabaseSchema {
  users: User[];
  pharmacies: Pharmacy[];
  licences: Licence[];
  pharmacists: Pharmacist[];
  medicines: Medicine[];
  inventory: InventoryItem[];
  stockHistory: StockHistoryEntry[];
  hospitalPricing: HospitalPricingItem[];
  subscriptions: Subscription[];
  payments: Payment[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  passwordResetTokens?: PasswordResetToken[];
  supportTickets?: SupportTicket[];
}

/** Public-safe DTO types (private verification fields & credentials stripped) */
export type PublicLicence = Omit<Licence, "privateDocRef">;
export type PublicPharmacist = Omit<Pharmacist, "privateCertificateRef">;

export interface PublicStockRow {
  inventoryId: string;
  medicineId: string;
  name: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  strength: string;
  packSize: string;
  category: string;
  mrp: number;
  availability: AvailabilityStatus;
  quantity: number;
  lastUpdatedAt: string;
  /** Present ONLY for hospital pharmacies */
  ptr?: number;
  ptc?: number;
}

export interface ReadinessCheckItem {
  key: string;
  label: string;
  detail: string;
  complete: boolean;
  href: string;
  mandatoryScope: "retail" | "hospital" | "recommended";
}

export interface WebsiteReadinessReport {
  score: number;
  completedCount: number;
  totalCount: number;
  daysSinceStockUpdate: number | null;
  stockOverdue: boolean;
  items: ReadinessCheckItem[];
}
