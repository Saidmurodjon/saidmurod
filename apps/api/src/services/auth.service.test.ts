import { beforeEach, describe, expect, mock, test } from "bun:test";
import { Database } from "bun:sqlite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import * as schema from "../db/schema";

// Runs the real migrations on an in-memory SQLite. `batch` exists only on D1,
// so it is imitated by running the statements in order. Foreign keys stay off
// (bun:sqlite's default), which proves that deletions don't rely on cascades.
function makeDb() {
  const sqlite = new Database(":memory:");
  const db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: `${import.meta.dir}/../../drizzle` });
  const batch = async (statements: PromiseLike<unknown>[]) => {
    const results: unknown[] = [];
    for (const statement of statements) results.push(await statement);
    return results;
  };
  return Object.assign(db, { batch });
}

let db = makeDb();
mock.module("../db/client", () => ({ getDb: () => db }));
// Exists only inside a Worker; the app's blog image routes import it.
mock.module("cloudflare:workers", () => ({ env: {} }));

const auth = await import("./auth.service");
const sessions = await import("./session.service");
const { loginWithExternalAccount } = await import("./identity.service");
const { clearThrottle, isThrottled } = await import("./throttle.service");
const telegram = await import("./telegramLogin.service");
const { env } = await import("../config/env");
const { app } = await import("../app");
const { safeNext } = await import("../utils/redirect");
const { readGoogleIdToken } = await import("../utils/googleOAuth");
const { fetchGithubProfile } = await import("../utils/githubOAuth");
const { verifyPassword, hashPassword } = await import("../utils/password");

const { users, userIdentities, userSessions, userTokens, telegramLogins, authThrottle, adminUsers } = schema;
const past = new Date(Date.now() - 60 * 60 * 24 * 1000);
const ali = { name: "Ali", email: "ali@example.com", password: "correct horse" };
const google = { provider: "google", subject: "g-1", email: ali.email, name: "Ali G", picture: null } as const;

async function registerAli() {
  const id = await auth.registerUser(ali);
  if (!id) throw new Error("registration failed");
  return id;
}

function post(path: string, body?: unknown, headers: Record<string, string> = {}) {
  return app.request(`/api${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

const errorCode = async (res: Response) => ((await res.json()) as { error: { message: string } }).error.message;
const cookieOf = (res: Response) => res.headers.get("set-cookie")?.split(";")[0] ?? "";

beforeEach(() => {
  db = makeDb();
  Object.assign(env, {
    jwtSecret: "test-secret",
    resendApiKey: "",
    webBaseUrl: "https://web.test",
    apiBaseUrl: "https://api.test",
    googleClientId: "",
    googleClientSecret: "",
    telegramBotToken: "",
    telegramBotUsername: "",
    telegramWebhookSecret: "",
  });
});

describe("email and password", () => {
  test("registers unverified, refuses a taken email", async () => {
    const id = await registerAli();
    expect(await auth.getAuthUser(id)).toMatchObject({
      email: ali.email,
      emailVerified: false,
      providers: ["password"],
    });
    expect(await auth.registerUser({ ...ali, name: "Vali" })).toBeNull();
  });

  test("login accepts the right password only and reports a block only after it", async () => {
    const userId = await registerAli();
    expect(await auth.checkPasswordLogin(ali.email, ali.password)).toEqual({ ok: true, userId });
    expect(await auth.checkPasswordLogin(ali.email, "wrong")).toEqual({ ok: false, reason: "bad_credentials" });
    expect(await auth.checkPasswordLogin("no@example.com", "x")).toEqual({ ok: false, reason: "bad_credentials" });

    await db.update(users).set({ blockedAt: new Date() });
    expect(await auth.checkPasswordLogin(ali.email, "wrong")).toEqual({ ok: false, reason: "bad_credentials" });
    expect(await auth.checkPasswordLogin(ali.email, ali.password)).toEqual({ ok: false, reason: "blocked" });
  });

  test("reset replaces the password, verifies the email, ends sessions and works once", async () => {
    const id = await registerAli();
    const session = await sessions.createSession(id);
    const token = (await auth.createPasswordResetToken(ali.email))!;

    expect(await auth.resetPassword(token, "new password 1")).toBe(id);
    expect(await sessions.getSessionUserId(session)).toBeNull();
    expect((await auth.getAuthUser(id))!.emailVerified).toBe(true);
    expect((await auth.checkPasswordLogin(ali.email, "new password 1")).ok).toBe(true);
    expect((await auth.checkPasswordLogin(ali.email, ali.password)).ok).toBe(false);
    expect(await auth.resetPassword(token, "another one 2")).toBeNull();
  });

  test("expired and wrong-purpose tokens are refused", async () => {
    const id = await registerAli();
    const verifyToken = await auth.createUserToken(id, "verify");
    expect(await auth.resetPassword(verifyToken, "new password 1")).toBeNull();
    const resetToken = (await auth.createPasswordResetToken(ali.email))!;
    await db.update(userTokens).set({ expiresAt: past });
    expect(await auth.resetPassword(resetToken, "new password 1")).toBeNull();
    expect(await auth.verifyEmail(verifyToken)).toBe(false);
    expect(await auth.createPasswordResetToken("no@example.com")).toBeNull();
  });

  test("verify link works once", async () => {
    const id = await registerAli();
    const token = await auth.createUserToken(id, "verify");
    expect(await auth.verifyEmail(token)).toBe(true);
    expect((await auth.getAuthUser(id))!.emailVerified).toBe(true);
    expect(await auth.verifyEmail(token)).toBe(false);
  });

  test("deleting an account leaves nothing of it and nobody else's data is touched", async () => {
    const id = await registerAli();
    const other = (await auth.registerUser({ ...ali, email: "vali@example.com" }))!;
    const otherSession = await sessions.createSession(other);
    await sessions.createSession(id);
    await auth.createUserToken(id, "verify");
    await db.insert(userIdentities).values({ provider: "telegram", subject: "77", userId: id });
    await db.insert(telegramLogins).values({ nonceHash: "h", claimedBy: "77", claimedName: "Ali" });

    await auth.deleteUser(id);
    expect((await db.select().from(users)).map((row) => row.id)).toEqual([other]);
    for (const table of [userIdentities, userTokens, telegramLogins]) {
      expect(await db.select().from(table)).toEqual([]);
    }
    expect(await sessions.getSessionUserId(otherSession)).toBe(other);
    expect(await db.select().from(userSessions)).toHaveLength(1);
  });

  test("a hash with more iterations than production allows fails cleanly", async () => {
    const hash = await hashPassword("secret pass");
    expect(hash.startsWith("pbkdf2$100000$")).toBe(true);
    expect(await verifyPassword("secret pass", hash)).toBe(true);
    expect(await verifyPassword("secret pass", hash.replace("$100000$", "$210000$"))).toBe(false);
  });
});

describe("sessions", () => {
  test("stores only a hash; expired, deleted and blocked sessions stop working", async () => {
    const id = await registerAli();
    const token = await sessions.createSession(id);
    expect(await sessions.getSessionUserId(token)).toBe(id);
    expect((await db.select().from(userSessions))[0]!.tokenHash).not.toBe(token);

    await db.update(users).set({ blockedAt: new Date() });
    expect(await sessions.getSessionUserId(token)).toBeNull();
    await db.update(users).set({ blockedAt: null });

    await db.update(userSessions).set({ expiresAt: past });
    expect(await sessions.getSessionUserId(token)).toBeNull();

    const second = await sessions.createSession(id);
    expect(await db.select().from(userSessions)).toHaveLength(1);
    await sessions.deleteSession(second);
    expect(await sessions.getSessionUserId(second)).toBeNull();
  });
});

describe("external accounts", () => {
  test("creates once, then recognises the same subject even if its email changed", async () => {
    const first = await loginWithExternalAccount(google);
    const again = await loginWithExternalAccount({ ...google, email: "moved@example.com" });
    expect(again).toEqual(first);
    expect(await db.select().from(users)).toHaveLength(1);
  });

  test("links to a verified account and keeps its password and sessions", async () => {
    const userId = await registerAli();
    await db.update(users).set({ emailVerified: true });
    const session = await sessions.createSession(userId);
    expect(await loginWithExternalAccount(google)).toEqual({ blocked: false, userId });
    expect((await auth.getAuthUser(userId))!.providers).toEqual(["google", "password"]);
    expect(await sessions.getSessionUserId(session)).toBe(userId);
  });

  test("taking over an unverified account wipes its password, sessions and links", async () => {
    const userId = await registerAli();
    const session = await sessions.createSession(userId);
    const resetToken = await auth.createUserToken(userId, "reset");
    expect(await loginWithExternalAccount(google)).toEqual({ blocked: false, userId });

    expect(await auth.getAuthUser(userId)).toMatchObject({
      name: "Ali G",
      emailVerified: true,
      providers: ["google"],
    });
    expect((await auth.checkPasswordLogin(ali.email, ali.password)).ok).toBe(false);
    expect(await sessions.getSessionUserId(session)).toBeNull();
    expect(await auth.resetPassword(resetToken, "attacker pass")).toBeNull();
  });

  test("blocked accounts can't get in through a linked or matching provider", async () => {
    await registerAli();
    await db.update(users).set({ blockedAt: new Date() });
    expect(await loginWithExternalAccount(google)).toEqual({ blocked: true });
    expect(await db.select().from(userIdentities)).toEqual([]);
  });

  test("Google tokens need our audience, a verified email and a valid expiry", () => {
    const claims = {
      iss: "https://accounts.google.com",
      aud: "client",
      exp: Date.now() / 1000 + 60,
      sub: "1",
      email: "Ali@Example.com",
      email_verified: true,
      name: "Şahzod Çori",
    };
    const token = (changes: object) =>
      `h.${Buffer.from(JSON.stringify({ ...claims, ...changes })).toString("base64url")}.s`;
    expect(readGoogleIdToken(token({}), "client")).toMatchObject({ email: "ali@example.com", name: "Şahzod Çori" });
    expect(readGoogleIdToken(token({ email_verified: false }), "client")).toBeNull();
    expect(readGoogleIdToken(token({ aud: "other" }), "client")).toBeNull();
    expect(readGoogleIdToken(token({ iss: "https://evil.com" }), "client")).toBeNull();
    expect(readGoogleIdToken(token({ exp: 1 }), "client")).toBeNull();
    expect(readGoogleIdToken("garbage", "client")).toBeNull();
  });

  test("GitHub sign-in needs a verified email", async () => {
    const client = { clientId: "a", clientSecret: "b", redirectUri: "c" };
    const fetcher = (verified: boolean) =>
      (async (url: string) => {
        if (url.endsWith("/access_token")) return Response.json({ access_token: "t" });
        if (url.endsWith("/user")) return Response.json({ id: 5, login: "ali", name: null, avatar_url: null });
        return Response.json([{ email: "Ali@Example.com", primary: true, verified }]);
      }) as unknown as typeof fetch;
    expect(await fetchGithubProfile("code", client, fetcher(true))).toEqual({
      subject: "5",
      email: ali.email,
      name: "ali",
      picture: null,
    });
    expect(await fetchGithubProfile("code", client, fetcher(false))).toBeNull();
  });
});

describe("throttle", () => {
  test("blocks above the limit per key and opens again after the window", async () => {
    const results = await Promise.all([1, 2, 3, 4].map(() => isThrottled("k", 3, 15)));
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(await isThrottled("other", 3, 15)).toBe(false);
    await db.update(authThrottle).set({ windowStart: past });
    expect(await isThrottled("k", 3, 15)).toBe(false);
    expect((await db.select().from(authThrottle).where(eq(authThrottle.key, "k")))[0]!.count).toBe(1);
    await clearThrottle("k");
    expect(await isThrottled("k", 1, 15)).toBe(false);
  });
});

describe("telegram", () => {
  const owner = { id: 1, first_name: "Ali", language_code: "en" };
  const stranger = { id: 2, first_name: "Eve", language_code: "en" };
  const chat = { id: 10, type: "private" };

  function makeBot() {
    const sent: { method: string; body: Record<string, unknown> }[] = [];
    const bot = async (method: string, body: Record<string, unknown>) => {
      sent.push({ method, body });
    };
    return { sent, bot, lastText: () => String(sent.at(-1)?.body.text) };
  }

  async function begin() {
    const login = await telegram.startTelegramLogin("test_bot", { device: "Chrome 140, macOS", place: null });
    const row = (await db.select().from(telegramLogins))[0]!;
    return { ...login, text: `/start login_${login.nonce}`, data: `ok:${row.nonceHash}` };
  }

  test("claim, confirm and poll sign the owner in exactly once, without a phone", async () => {
    const { bot, sent, lastText } = makeBot();
    const login = await begin();
    expect(await telegram.pollTelegramLogin(login.nonce)).toEqual({ status: "pending" });

    await telegram.handleTelegramMessage({ from: owner, chat, text: login.text }, bot);
    expect(lastText()).toContain(login.code);
    expect(lastText()).toContain("Chrome 140, macOS");
    expect(JSON.stringify(sent)).not.toContain("request_contact");
    expect(await telegram.pollTelegramLogin(login.nonce)).toEqual({ status: "pending" });

    await telegram.handleTelegramCallback({ id: "c", from: owner, data: login.data }, bot);
    const result = await telegram.pollTelegramLogin(login.nonce);
    if (result.status !== "ok") throw new Error(`unexpected ${result.status}`);
    expect(await auth.getAuthUser(result.userId)).toMatchObject({
      name: "Ali",
      email: null,
      emailVerified: false,
      providers: ["telegram"],
    });
    expect(await telegram.pollTelegramLogin(login.nonce)).toEqual({ status: "expired" });
  });

  test("another Telegram user can neither claim nor confirm", async () => {
    const { bot, lastText } = makeBot();
    const login = await begin();
    await telegram.handleTelegramCallback({ id: "c", from: stranger, data: login.data }, bot);
    expect(await telegram.pollTelegramLogin(login.nonce)).toEqual({ status: "pending" });

    await telegram.handleTelegramMessage({ from: owner, chat, text: login.text }, bot);
    await telegram.handleTelegramMessage({ from: stranger, chat, text: login.text }, bot);
    expect(lastText()).toContain("expired");
    await telegram.handleTelegramCallback({ id: "c", from: stranger, data: login.data }, bot);
    expect(await telegram.pollTelegramLogin(login.nonce)).toEqual({ status: "pending" });
    expect((await db.select().from(telegramLogins))[0]!.claimedBy).toBe("1");
  });

  test("expired logins and group chats are refused", async () => {
    const { bot, sent, lastText } = makeBot();
    const login = await begin();
    await telegram.handleTelegramMessage({ from: owner, chat: { id: 1, type: "group" }, text: login.text }, bot);
    expect(sent).toEqual([]);
    await db.update(telegramLogins).set({ createdAt: past });
    await telegram.handleTelegramMessage({ from: owner, chat, text: login.text }, bot);
    expect(lastText()).toContain("expired");
    expect(await telegram.pollTelegramLogin(login.nonce)).toEqual({ status: "expired" });
  });
});

describe("safeNext", () => {
  test("keeps own paths and refuses everything that leaves the site", () => {
    expect(safeNext("/uz/blog/x?a=1#b", "/f")).toBe("/uz/blog/x?a=1#b");
    const hostile = [
      "",
      "https://evil.com",
      "//evil.com",
      "/\\evil.com",
      "/\t/evil.com",
      "/\n/evil.com",
      "/.//evil.com",
      "evil.com",
      "javascript:alert(1)",
      `/${"a".repeat(600)}`,
    ];
    for (const next of hostile) expect(safeNext(next, "/f")).toBe("/f");
  });
});

describe("HTTP contract", () => {
  test("register, me, logout; the cookie is httpOnly and Lax", async () => {
    const res = await post("/auth/register", { ...ali, email: " Ali@Example.com ", locale: "uz" });
    expect(res.status).toBe(201);
    expect(res.headers.get("set-cookie")).toContain("HttpOnly; SameSite=Lax");
    expect(res.headers.get("cache-control")).toBe("no-store");
    const cookie = cookieOf(res);

    const me = await app.request("/api/auth/me", { headers: { cookie } });
    expect(await me.json()).toMatchObject({ data: { user: { email: ali.email, providers: ["password"] } } });
    expect((await post("/auth/logout", undefined, { cookie })).status).toBe(200);
    const after = await app.request("/api/auth/me", { headers: { cookie } });
    expect(await after.json()).toEqual({ data: { user: null } });
  });

  test("bad input gives stable codes", async () => {
    expect(await errorCode(await post("/auth/register", { ...ali, password: "short" }))).toBe("weak_password");
    expect(await errorCode(await post("/auth/register", { ...ali, password: "x".repeat(129) }))).toBe("weak_password");
    expect(await errorCode(await post("/auth/register", { ...ali, email: "nope" }))).toBe("bad_request");
    expect(await errorCode(await post("/auth/register", { name: "A", email: ali.email }))).toBe("bad_request");
    expect(await errorCode(await post("/auth/login"))).toBe("bad_request");
    expect(await errorCode(await post("/auth/telegram/start", {}))).toBe("not_configured");
  });

  test("cross-site form posts are refused, sign-out included", async () => {
    for (const path of ["register", "login", "forgot", "reset", "logout", "telegram/start", "telegram/poll"]) {
      const res = await post(`/auth/${path}`, ali, { "content-type": "text/plain" });
      expect(res.status).toBe(400);
      expect(res.headers.get("set-cookie")).toBeNull();
    }
  });

  test("login locks after ten failures for that email", async () => {
    await registerAli();
    for (let i = 0; i < 10; i++) {
      expect((await post("/auth/login", { email: ali.email, password: "wrong" })).status).toBe(401);
    }
    const locked = await post("/auth/login", { email: ali.email, password: ali.password });
    expect(locked.status).toBe(429);
    expect(await errorCode(locked)).toBe("too_many");
  });

  test("a visitor session never passes requireAdminAuth", async () => {
    await db.insert(adminUsers).values({ email: ali.email, passwordHash: await hashPassword("admin password") });
    const visitor = cookieOf(await post("/auth/register", ali));
    const token = visitor.split("=")[1];
    for (const cookie of [visitor, `saidmurod_admin_session=${token}`]) {
      const res = await app.request("/api/admin/auth/me", { headers: { cookie } });
      expect(res.status).toBe(401);
    }
    // The other way round: an admin cookie is not a visitor session either.
    const admin = cookieOf(await post("/admin/auth/login", { email: ali.email, password: "admin password" }));
    expect((await app.request("/api/admin/auth/me", { headers: { cookie: admin } })).status).toBe(200);
    const adminToken = admin.split("=")[1];
    const me = await app.request("/api/auth/me", { headers: { cookie: `saidmurod_session=${adminToken}` } });
    expect(await me.json()).toEqual({ data: { user: null } });
  });

  test("the visitor list is for admins only and never carries the password hash", async () => {
    await db.insert(adminUsers).values({ email: "boss@example.com", passwordHash: await hashPassword("admin password") });
    const visitor = cookieOf(await post("/auth/register", ali));
    await loginWithExternalAccount({ ...google, email: "vali@example.com", name: "Vali" });
    expect((await app.request("/api/admin/users", { headers: { cookie: visitor } })).status).toBe(401);

    const admin = cookieOf(await post("/admin/auth/login", { email: "boss@example.com", password: "admin password" }));
    const text = await (await app.request("/api/admin/users", { headers: { cookie: admin } })).text();
    expect(text).not.toContain("passwordHash");
    const { data } = JSON.parse(text) as { data: { email: string; providers: string[]; blocked: boolean }[] };
    const methods = Object.fromEntries(data.map((u) => [u.email, u.providers]));
    expect(methods).toEqual({ [ali.email]: ["password"], "vali@example.com": ["google"] });
    expect(data.every((u) => !u.blocked)).toBe(true);
  });

  test("admin login is limited in the database", async () => {
    const attempt = () => post("/admin/auth/login", { email: "a@example.com", password: "x" });
    for (let i = 0; i < 10; i++) expect((await attempt()).status).toBe(401);
    expect((await attempt()).status).toBe(429);
  });

  test("OAuth start uses the configured address; a mismatched state never signs in", async () => {
    const off = await app.request("/api/auth/google?locale=ru");
    expect(off.headers.get("location")).toBe("https://web.test/ru/login?error=not_configured");

    Object.assign(env, { googleClientId: "id", googleClientSecret: "secret" });
    const res = await app.request("/api/auth/google?locale=ru&next=//evil.com", { headers: { host: "evil.com" } });
    const location = new URL(res.headers.get("location")!);
    expect(location.searchParams.get("redirect_uri")).toBe("https://api.test/api/auth/google/callback");
    expect(decodeURIComponent(cookieOf(res))).toContain('"next":"/ru/account"');

    const back = (query: string) =>
      app.request(`/api/auth/google/callback?${query}`, { headers: { cookie: cookieOf(res) } });
    expect((await back("code=x&state=wrong")).headers.get("location")).toBe("https://web.test/ru/login?error=state");
    const cancelled = await back(`error=access_denied&state=${location.searchParams.get("state")}`);
    expect(cancelled.headers.get("location")).toBe("https://web.test/ru/login?error=google");
  });

  test("verify link redirects; the webhook needs its secret", async () => {
    const id = await registerAli();
    const token = await auth.createUserToken(id, "verify");
    const open = async () =>
      (await app.request(`/api/auth/verify?token=${token}&locale=uz`)).headers.get("location");
    expect(await open()).toBe("https://web.test/uz/login?status=verified");
    expect(await open()).toBe("https://web.test/uz/login?error=verify");

    expect((await post("/telegram/webhook", {})).status).toBe(401);
    Object.assign(env, { telegramWebhookSecret: "hook" });
    expect((await post("/telegram/webhook", {}, { "x-telegram-bot-api-secret-token": "no" })).status).toBe(401);
    expect((await post("/telegram/webhook", {}, { "x-telegram-bot-api-secret-token": "hook" })).status).toBe(200);
  });
});
