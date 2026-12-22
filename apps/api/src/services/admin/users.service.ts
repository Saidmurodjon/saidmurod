// Visitor accounts for the admin panel's list.
import { desc } from "drizzle-orm";
import type { AdminUserRecord, AuthMethod } from "@saidmurod/shared";
import { getDb } from "../../db/client";
import { userIdentities, users } from "../../db/schema";

// Two queries joined here rather than one per account. The password hash is
// only reported as "has a password" and never leaves this function.
export async function listUsers(): Promise<AdminUserRecord[]> {
  const db = getDb();
  const rows = await db.select().from(users).orderBy(desc(users.createdAt));
  const identities = await db.select({ userId: userIdentities.userId, provider: userIdentities.provider }).from(userIdentities);

  const methods = new Map<string, Set<AuthMethod>>();
  for (const { userId, provider } of identities) {
    methods.set(userId, (methods.get(userId) ?? new Set()).add(provider));
  }
  return rows.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerified,
    picture: user.picture,
    providers: [...(methods.get(user.id) ?? []), ...(user.passwordHash ? (["password"] as const) : [])],
    createdAt: user.createdAt.toISOString(),
    blocked: user.blockedAt !== null,
  }));
}
