// Visitor accounts: email and password, current user, mail links, deletion.
// Bodies and queries are validated in auth.routes.ts before these run.
import type { Context } from "hono";
import { getCookie } from "hono/cookie";
import type { AuthLocale, AuthProviders } from "@saidmurod/shared";
import { env } from "../config/env";
import { clientIp } from "../middlewares/rateLimit";
import { USER_COOKIE_NAME } from "../middlewares/requireUserAuth";
import {
  checkPasswordLogin,
  createPasswordResetToken,
  createUserToken,
  deleteUser,
  getAuthUser,
  registerUser,
  resetPassword,
  verifyEmail,
} from "../services/auth.service";
import { deleteSession, getSessionUserId } from "../services/session.service";
import { clearThrottle, isThrottled } from "../services/throttle.service";
import { sendResetEmail, sendVerifyEmail } from "../utils/authEmail";
import { authError } from "../utils/authError";
import { clearUserSessionCookie, readSignedInUser, startUserSession } from "./userSession";

const DAY_MINUTES = 24 * 60;
// Resend's free plan sends 100 emails a day for the whole site. Capping each
// kind keeps a flood of sign-ups from blocking resets or contact replies.
const MAILS_PER_DAY = 40;

// Runs mail work after the response. The visitor doesn't wait for Resend, and
// /forgot takes equally long whether or not the account exists. Mail is
// best-effort, so failures are only logged.
async function runAfterResponse(c: Context, work: () => Promise<void>): Promise<void> {
  const task = work().catch((err) => console.error("Auth email failed:", err));
  try {
    c.executionCtx.waitUntil(task);
  } catch {
    // No execution context outside a Worker (tests): just wait.
    await task;
  }
}

export function providers(c: Context) {
  const data: AuthProviders = {
    google: Boolean(env.googleClientId && env.googleClientSecret),
    github: Boolean(env.githubClientId && env.githubClientSecret),
    // Without the webhook secret the bot can't answer, so the button would hang.
    telegram: env.telegramBotToken && env.telegramWebhookSecret && env.telegramBotUsername ? env.telegramBotUsername : null,
  };
  return c.json({ data });
}

export async function me(c: Context) {
  const token = getCookie(c, USER_COOKIE_NAME);
  const userId = token ? await getSessionUserId(token) : null;
  return c.json({ data: { user: userId ? await getAuthUser(userId) : null } });
}

export async function register(c: Context) {
  const { locale, ...input } = c.req.valid("json" as never) as {
    name: string;
    email: string;
    password: string;
    locale: AuthLocale;
  };
  const userId = await registerUser(input);
  if (!userId) throw authError("email_taken");
  await startUserSession(c, userId);

  await runAfterResponse(c, async () => {
    if (await isThrottled("mail:verify", MAILS_PER_DAY, DAY_MINUTES)) return;
    const token = await createUserToken(userId, "verify");
    await sendVerifyEmail(input.email, locale, `${env.apiBaseUrl}/api/auth/verify?token=${token}&locale=${locale}`);
  });
  return c.json({ data: { user: await readSignedInUser(userId) } }, 201);
}

export async function login(c: Context) {
  const { email, password } = c.req.valid("json" as never) as { email: string; password: string };
  // Email and IP together: a stranger guessing from elsewhere can't lock the
  // owner out. The route also limits each IP, against trying many emails.
  const throttleKey = `login:${email}:${clientIp(c)}`;
  if (await isThrottled(throttleKey, 10, 15)) throw authError("too_many");

  const result = await checkPasswordLogin(email, password);
  if (!result.ok) throw authError(result.reason);
  await clearThrottle(throttleKey);
  await startUserSession(c, result.userId);
  return c.json({ data: { user: await readSignedInUser(result.userId) } });
}

// Always the same answer, even over the limit, so it never reveals whether an
// email has an account.
export async function forgot(c: Context) {
  const { email, locale } = c.req.valid("json" as never) as { email: string; locale: AuthLocale };
  const ip = clientIp(c);
  await runAfterResponse(c, async () => {
    if (await isThrottled(`resetip:${ip}`, 10, 60)) return;
    if (await isThrottled(`reset:${email}:${ip}`, 3, 60)) return;
    if (await isThrottled(`reset:${email}`, 10, 60)) return;
    const token = await createPasswordResetToken(email);
    if (!token || (await isThrottled("mail:reset", MAILS_PER_DAY, DAY_MINUTES))) return;
    await sendResetEmail(email, locale, `${env.webBaseUrl}/${locale}/reset?token=${token}`);
  });
  return c.json({ data: { ok: true } });
}

export async function reset(c: Context) {
  const { token, password } = c.req.valid("json" as never) as { token: string; password: string };
  const userId = await resetPassword(token, password);
  if (!userId) throw authError("bad_token");
  await startUserSession(c, userId);
  return c.json({ data: { user: await readSignedInUser(userId) } });
}

// Opened from an email, so it answers with a page to land on, never with JSON.
export async function verify(c: Context) {
  const { token, locale } = c.req.valid("query" as never) as { token: string; locale: AuthLocale };
  const allowed = !(await isThrottled(`verify:${clientIp(c)}`, 30, 60));
  const verified = allowed && token !== "" && (await verifyEmail(token));
  return c.redirect(`${env.webBaseUrl}/${locale}/login?${verified ? "status=verified" : "error=verify"}`);
}

export async function logout(c: Context) {
  const token = getCookie(c, USER_COOKIE_NAME);
  if (token) await deleteSession(token);
  clearUserSessionCookie(c);
  return c.json({ data: { loggedOut: true } });
}

export async function deleteAccount(c: Context) {
  await deleteUser(c.get("userId"));
  clearUserSessionCookie(c);
  return c.json({ data: { deleted: true } });
}
