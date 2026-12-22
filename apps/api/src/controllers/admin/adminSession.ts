// Starts the admin session cookie. Shared by the password and Google sign-ins
// so the cookie flags can't differ between them.
import type { Context } from "hono";
import { setCookie } from "hono/cookie";
import { env } from "../../config/env";
import { ADMIN_COOKIE_NAME } from "../../middlewares/requireAdminAuth";
import { signAdminToken } from "../../utils/jwt";

export async function startAdminSession(c: Context, adminId: number, email: string): Promise<void> {
  setCookie(c, ADMIN_COOKIE_NAME, await signAdminToken(adminId, email), {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "Lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}
