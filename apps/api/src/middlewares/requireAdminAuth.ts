import type { Context, Next } from "hono";
import { getCookie } from "hono/cookie";
import { HTTPException } from "hono/http-exception";
import { verifyAdminToken } from "../utils/jwt";

export const ADMIN_COOKIE_NAME = "saidmurod_admin_session";

export async function requireAdminAuth(c: Context, next: Next) {
  const token = getCookie(c, ADMIN_COOKIE_NAME);
  if (!token) {
    throw new HTTPException(401, { message: "Not authenticated" });
  }
  try {
    const payload = await verifyAdminToken(token);
    c.set("adminId", payload.sub);
    c.set("adminEmail", payload.email);
  } catch {
    throw new HTTPException(401, { message: "Session expired or invalid" });
  }
  await next();
}
