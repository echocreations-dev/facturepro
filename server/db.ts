import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { InsertUser, proformaWorkspace, users } from "../drizzle/schema";
import { ENV } from "./_core/env";

type Db = ReturnType<typeof drizzle>;

let _db: Db | null = null;
let _client: ReturnType<typeof postgres> | null = null;

function createDb(): Db | null {
  const url = ENV.databaseUrl;
  if (!url) return null;
  // Supabase's connection pooler (pgbouncer) does not support prepared
  // statements, so they are disabled. `max: 5` keeps serverless instances light.
  // Supabase also rejects plain TCP ("SSL connection is required"), so TLS is
  // requested explicitly unless the target is a local database or already says
  // otherwise.
  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])/i.test(safeHostname(url));
  const sslDisabled = /[?&]sslmode=disable/i.test(url);
  _client = postgres(url, {
    prepare: false,
    max: 5,
    idle_timeout: 20,
    ...(isLocal || sslDisabled ? {} : { ssl: "require" as const }),
  });
  return drizzle(_client);
}

function safeHostname(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

export function getDb(): Db {
  if (!_db) _db = createDb();
  if (!_db) throw new Error("Database is not available: set DATABASE_URL or POSTGRES_URL");
  return _db;
}

export function closeDb(): Promise<void> {
  const client = _client;
  _client = null;
  _db = null;
  return client ? client.end({ timeout: 5 }) : Promise.resolve();
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = getDb();

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = { lastSignedIn: new Date() };
  const textFields = ["name", "email", "loginMethod"] as const;
  textFields.forEach(field => {
    if (user[field] !== undefined) {
      values[field] = user[field] ?? null;
      updateSet[field] = user[field] ?? null;
    }
  });
  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }
  if (!values.lastSignedIn) values.lastSignedIn = new Date();

  await db
    .insert(users)
    .values(values)
    .onConflictDoUpdate({ target: users.openId, set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = getDb();
  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);
  return result.length ? result[0] : undefined;
}

export async function readWorkspace(): Promise<string | null> {
  const db = getDb();
  const rows = await db
    .select({ payload: proformaWorkspace.payload })
    .from(proformaWorkspace)
    .where(eq(proformaWorkspace.id, 1))
    .limit(1);
  return rows[0]?.payload ?? null;
}

export async function writeWorkspace(payload: string): Promise<void> {
  const db = getDb();
  await db
    .insert(proformaWorkspace)
    .values({ id: 1, payload, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: proformaWorkspace.id,
      set: { payload, updatedAt: new Date() },
    });
}
