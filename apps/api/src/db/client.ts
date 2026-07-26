import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { env } from "../config/env";
import * as schema from "./schema";

type Db = ReturnType<typeof drizzle<typeof schema>>;

let cachedDb: Db | null = null;

// Neon's client throws immediately on an empty connection string, so the
// connection is only opened on first real use — this lets the server boot
// (and non-DB routes like /health work) even before DATABASE_URL is set.
export function getDb(): Db {
  if (!cachedDb) {
    if (!env.databaseUrl) {
      throw new Error("DATABASE_URL is not set");
    }
    const sql = neon(env.databaseUrl);
    cachedDb = drizzle(sql, { schema });
  }
  return cachedDb;
}
