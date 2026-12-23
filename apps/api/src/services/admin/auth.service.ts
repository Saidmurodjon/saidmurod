import { eq } from "drizzle-orm";
import { env } from "../../config/env";
import { getDb } from "../../db/client";
import { adminUsers } from "../../db/schema";
import { isAdminGoogleEmail } from "../../utils/adminGoogle";
import type { AdminTokenPayload } from "../../utils/jwt";
import { sha256 } from "../../utils/token";

export async function findAdminByEmail(email: string) {
  const rows = await getDb().select().from(adminUsers).where(eq(adminUsers.email, email));
  return rows[0] ?? null;
}

// A signed token alone stays valid for 7 days whatever happens meanwhile. This
// ends it early when the admin is removed, the password is changed (what one does
// after a break-in), or ADMIN_GOOGLE_EMAIL names another account (id 0 = Google).
export async function isAdminSessionCurrent({ sub, email, stamp }: AdminTokenPayload): Promise<boolean> {
  if (sub === 0) return isAdminGoogleEmail("google", email, env.adminGoogleEmail);
  const admin = await findAdminByEmail(email);
  return admin !== null && admin.id === sub && stamp === (await sha256(admin.passwordHash));
}
