import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// Database client for server code only (Server Actions, route handlers).
// DATABASE_URL is Supabase's "Transaction pooler" connection string (port
// 6543), the one meant for serverless functions; that pooler does not support
// prepared statements, hence `prepare: false`.
// The client is created on first use, so pages that never touch the database
// build and run without DATABASE_URL.

type Database = ReturnType<typeof drizzle<typeof schema>>;

// One client per server process: in development, hot reload re-runs this
// module, so the client is kept on globalThis instead of opening new pools.
const cache = globalThis as unknown as { db?: Database };

export function getDb(): Database {
  if (cache.db) return cache.db;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set.");
  const client = postgres(url, { prepare: false });
  cache.db = drizzle(client, { schema });
  return cache.db;
}
