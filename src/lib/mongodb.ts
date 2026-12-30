import { MongoClient, type Db, type Document } from "mongodb";
import type { DatabaseSchema } from "./types";

const COLLECTIONS = [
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
  "passwordResetTokens",
  "supportTickets",
] as const;

type CollectionName = (typeof COLLECTIONS)[number];

interface GlobalMongo {
  __psMongoClient?: Promise<MongoClient>;
  __psMongoIndexed?: boolean;
}

const g = globalThis as typeof globalThis & GlobalMongo;

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim().length > 0);
}

function getDbName(): string {
  return process.env.MONGODB_DB_NAME?.trim() || "pharmasetu";
}

export async function getMongoDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }
  if (!g.__psMongoClient) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      minPoolSize: 0,
      serverSelectionTimeoutMS: 8000,
    });
    g.__psMongoClient = client.connect();
  }
  const connectedClient = await g.__psMongoClient;
  const db = connectedClient.db(getDbName());
  if (!g.__psMongoIndexed) {
    await ensureMongoIndexes(db);
    g.__psMongoIndexed = true;
  }
  return db;
}

async function ensureMongoIndexes(db: Db): Promise<void> {
  await Promise.all([
    db.collection("users").createIndex({ id: 1 }, { unique: true }),
    db.collection("users").createIndex({ email: 1 }, { unique: true }),
    db.collection("pharmacies").createIndex({ id: 1 }, { unique: true }),
    db.collection("pharmacies").createIndex({ slug: 1 }, { unique: true }),
    db.collection("pharmacies").createIndex({ district: 1, type: 1, status: 1 }),
    db.collection("licences").createIndex({ id: 1 }, { unique: true }),
    db.collection("licences").createIndex({ pharmacyId: 1 }),
    db.collection("pharmacists").createIndex({ id: 1 }, { unique: true }),
    db.collection("pharmacists").createIndex({ pharmacyId: 1, isPrimary: 1 }),
    db.collection("medicines").createIndex({ id: 1 }, { unique: true }),
    db.collection("medicines").createIndex({ pharmacyId: 1, brandName: 1 }),
    db.collection("inventory").createIndex({ id: 1 }, { unique: true }),
    db
      .collection("inventory")
      .createIndex({ pharmacyId: 1, medicineId: 1 }, { unique: true }),
    db.collection("stockHistory").createIndex({ id: 1 }, { unique: true }),
    db.collection("stockHistory").createIndex({ pharmacyId: 1, publishedAt: -1 }),
    db.collection("hospitalPricing").createIndex({ id: 1 }, { unique: true }),
    db
      .collection("hospitalPricing")
      .createIndex({ pharmacyId: 1, medicineId: 1 }, { unique: true }),
    db.collection("subscriptions").createIndex({ id: 1 }, { unique: true }),
    db.collection("subscriptions").createIndex({ pharmacyId: 1 }, { unique: true }),
    db.collection("payments").createIndex({ id: 1 }, { unique: true }),
    db.collection("payments").createIndex({ pharmacyId: 1, paidAt: -1 }),
    db.collection("payments").createIndex({ razorpayOrderId: 1 }, { sparse: true }),
    db.collection("notifications").createIndex({ id: 1 }, { unique: true }),
    db.collection("notifications").createIndex({ pharmacyId: 1, isRead: 1, createdAt: -1 }),
    db.collection("auditLogs").createIndex({ id: 1 }, { unique: true }),
    db.collection("auditLogs").createIndex({ pharmacyId: 1, createdAt: -1 }),
    db.collection("passwordResetTokens").createIndex({ id: 1 }, { unique: true }),
    db.collection("passwordResetTokens").createIndex({ tokenHash: 1 }, { unique: true }),
    db.collection("supportTickets").createIndex({ id: 1 }, { unique: true }),
    db.collection("supportTickets").createIndex({ createdAt: -1 }),
  ]);
}

function stripMongoId<T>(doc: Document): T {
  const { _id: _ignored, ...rest } = doc;
  return rest as T;
}

export async function readAllFromMongo(): Promise<DatabaseSchema> {
  const db = await getMongoDb();
  const entries = await Promise.all(
    COLLECTIONS.map(async (name) => {
      const docs = await db.collection(name).find({}).toArray();
      return [name, docs.map((d) => stripMongoId<unknown>(d))] as const;
    })
  );
  const out = Object.fromEntries(entries) as unknown as DatabaseSchema;
  return {
    users: out.users || [],
    pharmacies: out.pharmacies || [],
    licences: out.licences || [],
    pharmacists: out.pharmacists || [],
    medicines: out.medicines || [],
    inventory: out.inventory || [],
    stockHistory: out.stockHistory || [],
    hospitalPricing: out.hospitalPricing || [],
    subscriptions: out.subscriptions || [],
    payments: out.payments || [],
    notifications: out.notifications || [],
    auditLogs: out.auditLogs || [],
    passwordResetTokens: out.passwordResetTokens || [],
    supportTickets: out.supportTickets || [],
  };
}

function getCollectionArray(
  schema: DatabaseSchema,
  name: CollectionName
): Array<{ id: string }> {
  return (schema[name] ?? []) as Array<{ id: string }>;
}

/**
 * Syncs only changed/inserted/deleted documents per collection back to MongoDB Atlas
 * using bulkWrite so unrelated collections remain untouched.
 */
export async function syncDiffToMongo(
  before: DatabaseSchema,
  after: DatabaseSchema
): Promise<void> {
  const db = await getMongoDb();

  await Promise.all(
    COLLECTIONS.map(async (name) => {
      const prevArr = getCollectionArray(before, name);
      const nextArr = getCollectionArray(after, name);

      const prevMap = new Map<string, string>();
      for (const item of prevArr) {
        prevMap.set(item.id, JSON.stringify(item));
      }

      const nextIds = new Set<string>();
      const ops: Array<Record<string, unknown>> = [];

      for (const item of nextArr) {
        nextIds.add(item.id);
        const serialized = JSON.stringify(item);
        if (prevMap.get(item.id) !== serialized) {
          ops.push({
            replaceOne: {
              filter: { id: item.id },
              replacement: item,
              upsert: true,
            },
          });
        }
      }

      const deletedIds: string[] = [];
      for (const id of prevMap.keys()) {
        if (!nextIds.has(id)) {
          deletedIds.push(id);
        }
      }
      if (deletedIds.length > 0) {
        ops.push({
          deleteMany: {
            filter: { id: { $in: deletedIds } },
          },
        });
      }

      if (ops.length > 0) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await db.collection(name).bulkWrite(ops as any, { ordered: false });
      }
    })
  );
}
