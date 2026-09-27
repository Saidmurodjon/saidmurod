// Drizzle client for the Bun-run seed scripts (seed.ts, seedAdmin.ts,
// seed-more-projects.ts), which run outside the Worker and so can't use
// `cloudflare:workers` like client.ts does.
import { getPlatformProxy } from "wrangler";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

// Borrows wrangler's local D1 (.wrangler/state — the same data `wrangler dev`
// serves), so seeding needs no Cloudflare credentials. Production data is
// loaded via `wrangler d1 execute --remote` instead, never from these scripts.
// Callers must `await dispose()` or the process keeps the local runtime alive.
export async function getScriptDb() {
  const proxy = await getPlatformProxy<Cloudflare.Env>({ remoteBindings: false });
  return { db: drizzle(proxy.env.DB, { schema }), dispose: proxy.dispose };
}
