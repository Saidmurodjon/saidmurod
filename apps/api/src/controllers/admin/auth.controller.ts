import type { Context } from "hono";
import { deleteCookie } from "hono/cookie";
import { HTTPException } from "hono/http-exception";
import { findAdminByEmail } from "../../services/admin/auth.service";
import { UNKNOWN_ACCOUNT_HASH, verifyPassword } from "../../utils/password";
import { ADMIN_COOKIE_NAME } from "../../middlewares/requireAdminAuth";
import { startAdminSession } from "./adminSession";

export async function login(c: Context) {
  const { email, password } = c.req.valid("json" as never) as { email: string; password: string };

  const admin = await findAdminByEmail(email);
  const isCorrect = await verifyPassword(password, admin?.passwordHash ?? UNKNOWN_ACCOUNT_HASH);
  if (!admin || !isCorrect) {
    throw new HTTPException(401, { message: "Invalid email or password" });
  }

  await startAdminSession(c, admin.id, admin.email, admin.passwordHash);
  return c.json({ data: { email: admin.email } });
}

export function logout(c: Context) {
  deleteCookie(c, ADMIN_COOKIE_NAME, { path: "/" });
  return c.json({ data: { loggedOut: true } });
}

export function me(c: Context) {
  return c.json({ data: { email: c.get("adminEmail") } });
}
