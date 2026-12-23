// Visitor accounts with email and password, and reading or deleting any
// visitor account. The admin login lives in services/admin/auth.service.ts.
import { and, eq, gt, inArray, lte } from "drizzle-orm";
import type { AuthUser } from "@saidmurod/shared";
import { getDb } from "../db/client";
import { telegramLogins, userIdentities, users, userSessions, userTokens } from "../db/schema";
import { hashPassword, UNKNOWN_ACCOUNT_HASH, verifyPassword } from "../utils/password";
import { randomToken, sha256 } from "../utils/token";

type TokenPurpose = "verify" | "reset";

const TOKEN_MINUTES: Record<TokenPurpose, number> = { verify: 24 * 60, reset: 60 };

// The public shape of an account. `providers` tells the account page which
// sign-in methods exist, so the password itself is only reported as present.
export async function getAuthUser(userId: string): Promise<AuthUser | null> {
  const db = getDb();
  const user = (await db.select().from(users).where(eq(users.id, userId)))[0];
  if (!user) return null;
  const identities = await db
    .select({ provider: userIdentities.provider })
    .from(userIdentities)
    .where(eq(userIdentities.userId, userId));
  const linked = [...new Set(identities.map((identity) => identity.provider))];
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerified,
    picture: user.picture,
    providers: user.passwordHash ? [...linked, "password"] : linked,
    createdAt: user.createdAt.toISOString(),
  };
}

// Null when the email is taken. The insert decides that, not the earlier
// lookup (which only saves hashing), so two parallel sign-ups can't both win.
export async function registerUser(input: { name: string; email: string; password: string }): Promise<string | null> {
  const db = getDb();
  const taken = await db.select({ id: users.id }).from(users).where(eq(users.email, input.email));
  if (taken.length > 0) return null;
  const rows = await db
    .insert(users)
    .values({
      id: crypto.randomUUID(),
      name: input.name,
      email: input.email,
      passwordHash: await hashPassword(input.password),
    })
    .onConflictDoNothing()
    .returning({ id: users.id });
  return rows[0]?.id ?? null;
}

export type PasswordLoginResult =
  | { ok: true; userId: string }
  | { ok: false; reason: "bad_credentials" | "blocked" };

// "blocked" is only revealed after a correct password, so a stranger can't use
// it to find out which emails have accounts.
export async function checkPasswordLogin(email: string, password: string): Promise<PasswordLoginResult> {
  const user = (await getDb().select().from(users).where(eq(users.email, email)))[0];
  const isCorrect = await verifyPassword(password, user?.passwordHash ?? UNKNOWN_ACCOUNT_HASH);
  if (!user || !isCorrect) {
    return { ok: false, reason: "bad_credentials" };
  }
  return user.blockedAt ? { ok: false, reason: "blocked" } : { ok: true, userId: user.id };
}

// Creates a mail-link token and returns it; the database keeps only the hash.
export async function createUserToken(userId: string, purpose: TokenPurpose): Promise<string> {
  const token = randomToken();
  const now = new Date();
  const db = getDb();
  await db.batch([
    db.delete(userTokens).where(and(eq(userTokens.userId, userId), lte(userTokens.expiresAt, now))),
    db.insert(userTokens).values({
      tokenHash: await sha256(token),
      userId,
      purpose,
      expiresAt: new Date(now.getTime() + TOKEN_MINUTES[purpose] * 60 * 1000),
    }),
  ]);
  return token;
}

// Deleting and reading in one statement makes a link single-use even when it
// is opened twice at the same moment.
async function consumeUserToken(token: string, purpose: TokenPurpose): Promise<string | null> {
  const rows = await getDb()
    .delete(userTokens)
    .where(
      and(
        eq(userTokens.tokenHash, await sha256(token)),
        eq(userTokens.purpose, purpose),
        gt(userTokens.expiresAt, new Date()),
      ),
    )
    .returning({ userId: userTokens.userId });
  return rows[0]?.userId ?? null;
}

// Null when there is nobody to write to. Accounts without a password are
// included: owning the inbox is enough to add one to a Google account.
export async function createPasswordResetToken(email: string): Promise<string | null> {
  const user = (await getDb().select().from(users).where(eq(users.email, email)))[0];
  if (!user || user.blockedAt) return null;
  return createUserToken(user.id, "reset");
}

// Using the link proves the inbox is theirs, so the email counts as confirmed.
// Every old session ends: a reset is what people do after a break-in.
export async function resetPassword(token: string, password: string): Promise<string | null> {
  const userId = await consumeUserToken(token, "reset");
  if (!userId) return null;
  const passwordHash = await hashPassword(password);
  const db = getDb();
  await db.batch([
    db.update(users).set({ passwordHash, emailVerified: true }).where(eq(users.id, userId)),
    db.delete(userSessions).where(eq(userSessions.userId, userId)),
    db.delete(userTokens).where(eq(userTokens.userId, userId)),
  ]);
  return userId;
}

export async function verifyEmail(token: string): Promise<boolean> {
  const userId = await consumeUserToken(token, "verify");
  if (!userId) return false;
  await getDb().update(users).set({ emailVerified: true }).where(eq(users.id, userId));
  return true;
}

// Children are deleted explicitly although the foreign keys cascade: cascades
// depend on a connection setting, and leftover sessions or identities would
// break the promise that deleting an account removes everything.
export async function deleteUser(userId: string): Promise<void> {
  const db = getDb();
  const telegramIds = db
    .select({ subject: userIdentities.subject })
    .from(userIdentities)
    .where(and(eq(userIdentities.userId, userId), eq(userIdentities.provider, "telegram")));
  await db.batch([
    db.delete(telegramLogins).where(inArray(telegramLogins.claimedBy, telegramIds)),
    db.delete(userSessions).where(eq(userSessions.userId, userId)),
    db.delete(userTokens).where(eq(userTokens.userId, userId)),
    db.delete(userIdentities).where(eq(userIdentities.userId, userId)),
    db.delete(users).where(eq(users.id, userId)),
  ]);
}
