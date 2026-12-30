import type { DatabaseSchema } from "./types";
import { readDb, updateDb } from "./db";
import { isMongoConfigured, readAllFromMongo, syncDiffToMongo } from "./mongodb";
import { createSeedDatabase } from "./seed";
import { isDemoAccountsEnabled } from "./business";

export type StorageBackend = "mongodb" | "json";

export function getStorageBackend(): StorageBackend {
  return isMongoConfigured() ? "mongodb" : "json";
}

function cloneSchema(db: DatabaseSchema): DatabaseSchema {
  return JSON.parse(JSON.stringify(db)) as DatabaseSchema;
}

/**
 * Loads the full database snapshot from MongoDB Atlas (when MONGODB_URI is set)
 * or from the local JSON / serverless /tmp store otherwise.
 * Note: Demo seed data is only auto-inserted when MongoDB is empty AND demo accounts are enabled.
 */
export async function loadStore(): Promise<DatabaseSchema> {
  if (isMongoConfigured()) {
    const data = await readAllFromMongo();
    if (data.users.length === 0 && isDemoAccountsEnabled()) {
      const seed = createSeedDatabase();
      await syncDiffToMongo(data, seed);
      return seed;
    }
    return data;
  }
  return readDb();
}

/**
 * Runs a mutation against MongoDB Atlas (via per-collection bulkWrite diff)
 * or against the local JSON / serverless /tmp store.
 */
export async function mutateStore<T>(
  mutator: (db: DatabaseSchema) => T
): Promise<T> {
  if (isMongoConfigured()) {
    const before = await readAllFromMongo();
    if (before.users.length === 0 && isDemoAccountsEnabled()) {
      const seed = createSeedDatabase();
      await syncDiffToMongo(before, seed);
      const afterSeed = cloneSchema(seed);
      const result = mutator(afterSeed);
      await syncDiffToMongo(seed, afterSeed);
      return result;
    }
    const working = cloneSchema(before);
    const result = mutator(working);
    await syncDiffToMongo(before, working);
    return result;
  }
  return updateDb(mutator);
}
