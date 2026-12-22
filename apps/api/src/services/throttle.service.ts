// Attempt limits for sign-in endpoints, counted in D1.
import { eq, lt, sql } from "drizzle-orm";
import { getDb } from "../db/client";
import { authThrottle } from "../db/schema";

// Counts one attempt for `key` and returns true once there are more than `max`
// within the window. It is a single upsert on purpose: a separate read and
// write would let parallel requests slip through between the two.
export async function isThrottled(key: string, max: number, windowMinutes: number): Promise<boolean> {
  const now = new Date();
  const cutoff = Math.floor(now.getTime() / 1000) - windowMinutes * 60;
  const windowExpired = sql`${authThrottle.windowStart} <= ${cutoff}`;

  const rows = await getDb()
    .insert(authThrottle)
    .values({ key, count: 1, windowStart: now })
    .onConflictDoUpdate({
      target: authThrottle.key,
      set: {
        count: sql`CASE WHEN ${windowExpired} THEN 1 ELSE ${authThrottle.count} + 1 END`,
        windowStart: sql`CASE WHEN ${windowExpired} THEN excluded.window_start ELSE ${authThrottle.windowStart} END`,
      },
    })
    .returning({ count: authThrottle.count });

  // Keys hold emails and IPs, so old rows are swept now and then instead of
  // being kept forever; two days is longer than any window in use.
  if (Math.random() < 0.02) {
    await getDb()
      .delete(authThrottle)
      .where(lt(authThrottle.windowStart, new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000)));
  }
  return (rows[0]?.count ?? 1) > max;
}

// Forgets the attempts for `key`, so a few typos before a correct password
// don't count towards the next lockout.
export async function clearThrottle(key: string): Promise<void> {
  await getDb().delete(authThrottle).where(eq(authThrottle.key, key));
}
