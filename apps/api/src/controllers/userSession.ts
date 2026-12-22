// Starts and ends a visitor's session cookie. Shared by the password, OAuth
// and Telegram controllers so the cookie flags can't differ between them.
import type { Context } from "hono";
import { deleteCookie, setCookie } from "hono/cookie";
import type { AuthUser } from "@saidmurod/shared";
import { env } from "../config/env";
import { USER_COOKIE_NAME } from "../middlewares/requireUserAuth";
import { getAuthUser } from "../services/auth.service";
import { createSession, SESSION_DAYS } from "../services/session.service";
import { authError } from "../utils/authError";

export async function startUserSession(c: Context, userId: string): Promise<void> {
  setCookie(c, USER_COOKIE_NAME, await createSession(userId), {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "Lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export function clearUserSessionCookie(c: Context): void {
  deleteCookie(c, USER_COOKIE_NAME, { path: "/", secure: env.isProduction });
}

// The account can vanish between sign-in and this read (deleted in another
// tab), which is no different from not being signed in.
export async function readSignedInUser(userId: string): Promise<AuthUser> {
  const user = await getAuthUser(userId);
  if (!user) throw authError("unauthorized");
  return user;
}
