import type { Context, Next } from "hono";
import { getCookie } from "hono/cookie";
import { getSessionUserId } from "../services/session.service";
import { authError } from "../utils/authError";

// Own name, never the admin's: the two sign-ins must be able to coexist in one
// browser without either being mistaken for the other.
export const USER_COOKIE_NAME = "saidmurod_session";

// Guards endpoints for signed-in visitors. Unrelated to requireAdminAuth.
export async function requireUserAuth(c: Context, next: Next) {
  const token = getCookie(c, USER_COOKIE_NAME);
  const userId = token ? await getSessionUserId(token) : null;
  if (!userId) throw authError("unauthorized");
  c.set("userId", userId);
  await next();
}
