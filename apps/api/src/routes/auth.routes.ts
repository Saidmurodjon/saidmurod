import { Hono, type Context, type Next } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import {
  deleteAccount,
  forgot,
  login,
  logout,
  me,
  providers,
  register,
  reset,
  verify,
} from "../controllers/auth.controller";
import { finishOAuth, startOAuth } from "../controllers/oauth.controller";
import { poll, start } from "../controllers/telegram.controller";
import { jsonBody, requireJson } from "../middlewares/jsonBody";
import { rateLimit } from "../middlewares/rateLimit";
import { requireUserAuth } from "../middlewares/requireUserAuth";

// Lowercased here so every lookup and throttle key sees one spelling.
const email = z.string().trim().toLowerCase().max(254).email();
const newPassword = z.string().min(8).max(128);
// An unknown language is no reason to refuse a sign-in; English is the site's default.
const locale = z.enum(["uz", "en", "ru"]).catch("en");
const token = z.string().min(20).max(128);

const registerSchema = z.object({ name: z.string().trim().min(1).max(80), email, password: newPassword, locale });
// The length rule isn't applied here: a wrong password is wrong, not "weak".
// The cap only keeps absurd input away from the hash function.
const loginSchema = z.object({ email, password: z.string().max(1024) });
const forgotSchema = z.object({ email, locale });
const resetSchema = z.object({ token, password: newPassword });
const pollSchema = z.object({ nonce: z.string().regex(/^[A-Za-z0-9_-]{16,64}$/) });

// Page navigations can't show a JSON error, so bad values become empty ones
// and the controllers redirect with the matching ?error=.
const verifyQuery = z.object({ token: token.catch(""), locale });
const startQuery = z.object({ locale, next: z.string().catch("") });
const callbackQuery = z.object({ code: z.string().catch(""), state: z.string().catch("") });

const limit = (name: string, max: number, windowMinutes: number) =>
  rateLimit({ name, max, windowMinutes, message: "too_many" });

// Answers depend on the cookie, so no cache may ever keep one.
async function noStore(c: Context, next: Next) {
  await next();
  c.header("Cache-Control", "no-store");
}

export const authRoutes = new Hono()
  .use(noStore)
  .get("/providers", providers)
  .get("/me", me)
  .post("/register", requireJson, jsonBody(registerSchema), limit("register", 10, 60), register)
  .post("/login", requireJson, jsonBody(loginSchema), limit("loginip", 60, 15), login)
  .post("/forgot", requireJson, jsonBody(forgotSchema), forgot)
  .post("/reset", requireJson, jsonBody(resetSchema), limit("resetuse", 30, 60), reset)
  .get("/verify", zValidator("query", verifyQuery), verify)
  .post("/logout", requireJson, logout)
  .delete("/account", requireUserAuth, deleteAccount)
  .get("/google", zValidator("query", startQuery), startOAuth("google"))
  .get("/google/callback", zValidator("query", callbackQuery), finishOAuth("google"))
  .get("/github", zValidator("query", startQuery), startOAuth("github"))
  .get("/github/callback", zValidator("query", callbackQuery), finishOAuth("github"))
  .post("/telegram/start", requireJson, limit("tgstart", 20, 60), start)
  .post("/telegram/poll", requireJson, jsonBody(pollSchema), limit("tgpoll", 600, 10), poll);
