// Starts the admin session cookie. Shared by the password and Google sign-ins
// so the cookie flags can't differ between them. `passwordHash` is given only for
// a password sign-in; it ties the session to that password.
import type { Context } from "hono";
import { setCookie } from "hono/cookie";
import { env } from "../../config/env";
import { ADMIN_COOKIE_NAME } from "../../middlewares/requireAdminAuth";
import { signAdminToken } from "../../utils/jwt";
import { sha256 } from "../../utils/token";

export async function startAdminSession(c: Context, adminId: number, email: string, passwordHash?: string): Promise<void> {
  const stamp = passwordHash && (await sha256(passwordHash));
  setCookie(c, ADMIN_COOKIE_NAME, await signAdminToken(adminId, email, stamp), {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "Lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}
