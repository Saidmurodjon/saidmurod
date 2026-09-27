// Creates/updates the single admin account. Never hardcode credentials here —
// pass them via env vars at run time:
//   ADMIN_EMAIL=... ADMIN_PASSWORD=... bun run src/db/seedAdmin.ts
import { getScriptDb } from "./scriptClient";
import { adminUsers } from "./schema";
import { hashPassword } from "../utils/password";
import { eq } from "drizzle-orm";

async function run() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD env vars before running this script.");
  }

  const { db, dispose } = await getScriptDb();
  try {
    const passwordHash = await hashPassword(password);
    const existing = await db.select().from(adminUsers).where(eq(adminUsers.email, email));

    if (existing.length > 0) {
      await db.update(adminUsers).set({ passwordHash }).where(eq(adminUsers.email, email));
      console.log(`Updated password for existing admin: ${email}`);
    } else {
      await db.insert(adminUsers).values({ email, passwordHash });
      console.log(`Created admin: ${email}`);
    }
  } finally {
    await dispose();
  }
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
