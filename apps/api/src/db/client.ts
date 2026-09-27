// Worker-side Drizzle client over the Cloudflare D1 binding (`DB` in wrangler.toml).
import { env } from "cloudflare:workers";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

type Db = ReturnType<typeof drizzle<typeof schema>>;

let cachedDb: Db | null = null;

// Kept lazy on purpose: the binding is only read on first real use, so a
// missing/misnamed binding fails just the DB-backed request with a clear
// message instead of the whole Worker (and non-DB routes like /health).
// `env` comes from `cloudflare:workers` rather than the fetch handler's
// argument so services can keep calling getDb() without being handed a Context.
export function getDb(): Db {
  if (!cachedDb) {
    if (!env.DB) {
      throw new Error("D1 binding `DB` is not configured");
    }
    cachedDb = drizzle(env.DB, { schema });
  }
  return cachedDb;
}
