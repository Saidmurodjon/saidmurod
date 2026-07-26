import { eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { adminUsers } from "../../db/schema";

export async function findAdminByEmail(email: string) {
  const rows = await getDb().select().from(adminUsers).where(eq(adminUsers.email, email));
  return rows[0] ?? null;
}
