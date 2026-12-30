import fs from "fs";
import os from "os";
import path from "path";
import type { DatabaseSchema } from "./types";
import { createSeedDatabase } from "./seed";

const SEED_DATA_DIR = path.join(process.cwd(), "data");
const SEED_DB_FILE = path.join(SEED_DATA_DIR, "pharmasetu-db.json");

// Serverless hosts like Vercel have a read-only project directory; use /tmp for runtime writes there.
const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DATA_DIR = IS_SERVERLESS ? path.join(os.tmpdir(), "pharmasetu-data") : SEED_DATA_DIR;
const DB_FILE = path.join(DATA_DIR, "pharmasetu-db.json");

function ensureDbFile(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    if (IS_SERVERLESS && fs.existsSync(SEED_DB_FILE)) {
      const seedRaw = fs.readFileSync(SEED_DB_FILE, "utf8");
      fs.writeFileSync(DB_FILE, seedRaw, "utf8");
      return JSON.parse(seedRaw) as DatabaseSchema;
    }
    const seed = createSeedDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
  const raw = fs.readFileSync(DB_FILE, "utf8");
  return JSON.parse(raw) as DatabaseSchema;
}

export function readDb(): DatabaseSchema {
  if (fs.existsSync(DB_FILE)) {
    const raw = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(raw) as DatabaseSchema;
  }
  return ensureDbFile();
}

export function writeDb(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmpFile, DB_FILE);
}

export function updateDb<T>(mutator: (db: DatabaseSchema) => T): T {
  const db = readDb();
  const result = mutator(db);
  writeDb(db);
  return result;
}
