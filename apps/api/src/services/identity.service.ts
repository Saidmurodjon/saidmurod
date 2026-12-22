// Turns a sign-in confirmed by Google, GitHub or Telegram into a visitor account.
import { and, eq } from "drizzle-orm";
import type { AuthMethod } from "@saidmurod/shared";
import { getDb } from "../db/client";
import { userIdentities, users, userSessions, userTokens } from "../db/schema";

export interface ExternalAccount {
  provider: Exclude<AuthMethod, "password">;
  subject: string;
  // Must be verified by the provider and lowercased; null for Telegram.
  email: string | null;
  name: string;
  picture: string | null;
}

export type ExternalLoginResult = { blocked: true } | { blocked: false; userId: string };

// Order: the already linked account, then an account with the same email, then
// a new one. If the email match never confirmed its address, whoever registered
// it may not own it: the real owner is here now, so the old password, sessions
// and mail links are wiped and the name replaced.
export async function loginWithExternalAccount(account: ExternalAccount): Promise<ExternalLoginResult> {
  const db = getDb();
  const { provider, subject, email, name, picture } = account;

  const linked = await db
    .select({ id: users.id, blockedAt: users.blockedAt })
    .from(userIdentities)
    .innerJoin(users, eq(users.id, userIdentities.userId))
    .where(and(eq(userIdentities.provider, provider), eq(userIdentities.subject, subject)));
  if (linked[0]) {
    return linked[0].blockedAt ? { blocked: true } : { blocked: false, userId: linked[0].id };
  }

  const sameEmail = email ? (await db.select().from(users).where(eq(users.email, email)))[0] : undefined;
  if (sameEmail?.blockedAt) return { blocked: true };

  if (sameEmail) {
    const userId = sameEmail.id;
    const link = db.insert(userIdentities).values({ provider, subject, userId });
    if (sameEmail.emailVerified) {
      await db.batch([link, db.update(users).set({ picture: sameEmail.picture ?? picture }).where(eq(users.id, userId))]);
    } else {
      await db.batch([
        link,
        db.update(users).set({ emailVerified: true, passwordHash: null, name, picture }).where(eq(users.id, userId)),
        db.delete(userSessions).where(eq(userSessions.userId, userId)),
        db.delete(userTokens).where(eq(userTokens.userId, userId)),
      ]);
    }
    return { blocked: false, userId };
  }

  const userId = crypto.randomUUID();
  await db.batch([
    db.insert(users).values({ id: userId, name, email, emailVerified: email !== null, picture }),
    db.insert(userIdentities).values({ provider, subject, userId }),
  ]);
  return { blocked: false, userId };
}
