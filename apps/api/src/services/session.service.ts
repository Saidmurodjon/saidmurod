// Visitor sessions: opaque random tokens looked up in D1. Not JWTs, because
// requireAdminAuth accepts anything signed with JWT_SECRET, and because rows
// can be revoked (sign-out, password reset, account deletion).
import { and, eq, gt, lte } from "drizzle-orm";
import { getDb } from "../db/client";
import { users, userSessions } from "../db/schema";
import { randomToken, sha256 } from "../utils/token";

export const SESSION_DAYS = 30;

// Returns the token for the cookie; only its hash is stored. Also clears this
// visitor's expired sessions, so the table needs no separate cleanup job.
export async function createSession(userId: string): Promise<string> {
  const token = randomToken();
  const now = new Date();
  const db = getDb();
  await db.batch([
    db.delete(userSessions).where(and(eq(userSessions.userId, userId), lte(userSessions.expiresAt, now))),
    db.insert(userSessions).values({
      tokenHash: await sha256(token),
      userId,
      expiresAt: new Date(now.getTime() + SESSION_DAYS * 24 * 60 * 60 * 1000),
    }),
  ]);
  return token;
}

// Null for unknown, expired and blocked alike: a blocked visitor is simply
// signed out everywhere, without needing their sessions deleted.
export async function getSessionUserId(token: string): Promise<string | null> {
  const rows = await getDb()
    .select({ userId: users.id, blockedAt: users.blockedAt })
    .from(userSessions)
    .innerJoin(users, eq(users.id, userSessions.userId))
    .where(and(eq(userSessions.tokenHash, await sha256(token)), gt(userSessions.expiresAt, new Date())));
  const row = rows[0];
  return row && !row.blockedAt ? row.userId : null;
}

export async function deleteSession(token: string): Promise<void> {
  await getDb()
    .delete(userSessions)
    .where(eq(userSessions.tokenHash, await sha256(token)));
}
