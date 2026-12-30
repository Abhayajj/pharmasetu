/**
 * MongoDB Atlas / Mongoose Collection Schema Reference for PharmaSetu
 *
 * The running local MVP stores these exact 12 collections in data/pharmasetu-db.json
 * so it works instantaneously with zero external database setup.
 * When scaling to production, swap src/lib/db.ts with a Mongoose repository
 * using the collection shapes below.
 */

export const MONGO_COLLECTIONS = [
  "users",
  "pharmacies",
  "licences",
  "pharmacists",
  "medicines",
  "inventory",
  "stockHistory",
  "hospitalPricing",
  "subscriptions",
  "payments",
  "notifications",
  "auditLogs",
] as const;

export const MONGO_INDEX_PLAN = {
  users: ["{ email: 1 } (unique)"],
  pharmacies: ["{ slug: 1 } (unique)", "{ district: 1, type: 1, status: 1 }"],
  licences: ["{ pharmacyId: 1 }", "{ licenceNumber: 1 }"],
  pharmacists: ["{ pharmacyId: 1, isPrimary: 1 }", "{ registrationNumber: 1 }"],
  medicines: ["{ pharmacyId: 1, brandName: 1 }", "{ pharmacyId: 1, genericName: 1 }"],
  inventory: ["{ pharmacyId: 1, medicineId: 1 } (unique)", "{ pharmacyId: 1, availability: 1 }"],
  stockHistory: ["{ pharmacyId: 1, publishedAt: -1 }"],
  hospitalPricing: ["{ pharmacyId: 1, medicineId: 1 } (unique)"],
  subscriptions: ["{ pharmacyId: 1 } (unique)"],
  payments: ["{ pharmacyId: 1, paidAt: -1 }"],
  notifications: ["{ pharmacyId: 1, isRead: 1, createdAt: -1 }"],
  auditLogs: ["{ pharmacyId: 1, createdAt: -1 }"],
};
