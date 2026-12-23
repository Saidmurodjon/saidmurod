import type { Context, Next } from "hono";
import { getCookie } from "hono/cookie";
import { HTTPException } from "hono/http-exception";
import { isAdminSessionCurrent } from "../services/admin/auth.service";
import { verifyAdminToken } from "../utils/jwt";

export const ADMIN_COOKIE_NAME = "saidmurod_admin_session";

export async function requireAdminAuth(c: Context, next: Next) {
  const token = getCookie(c, ADMIN_COOKIE_NAME);
  if (!token) {
    throw new HTTPException(401, { message: "Not authenticated" });
  }
  const payload = await verifyAdminToken(token).catch(() => null);
  if (!payload || !(await isAdminSessionCurrent(payload))) {
    throw new HTTPException(401, { message: "Session expired or invalid" });
  }
  c.set("adminId", payload.sub);
  c.set("adminEmail", payload.email);
  await next();
}
