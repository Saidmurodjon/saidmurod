import type { Context } from "hono";
import { setCookie, deleteCookie } from "hono/cookie";
import { HTTPException } from "hono/http-exception";
import { findAdminByEmail } from "../../services/admin/auth.service";
import { verifyPassword } from "../../utils/password";
import { signAdminToken } from "../../utils/jwt";
import { ADMIN_COOKIE_NAME } from "../../middlewares/requireAdminAuth";
import { env } from "../../config/env";

export async function login(c: Context) {
  const { email, password } = c.req.valid("json" as never) as { email: string; password: string };

  const admin = await findAdminByEmail(email);
  if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
    throw new HTTPException(401, { message: "Invalid email or password" });
  }

  const token = await signAdminToken(admin.id, admin.email);
  setCookie(c, ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "Lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return c.json({ data: { email: admin.email } });
}

export function logout(c: Context) {
  deleteCookie(c, ADMIN_COOKIE_NAME, { path: "/" });
  return c.json({ data: { loggedOut: true } });
}

export function me(c: Context) {
  return c.json({ data: { email: c.get("adminEmail") } });
}
