// Protections that span several files, checked through the whole app on an
// in-memory database: contact limits, admin sessions, CSRF, CORS and links.
import { beforeEach, describe, expect, mock, test } from "bun:test";
import { Database } from "bun:sqlite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import * as schema from "./db/schema";

function makeDb() {
  const db = drizzle(new Database(":memory:"), { schema });
  migrate(db, { migrationsFolder: `${import.meta.dir}/../drizzle` });
  return db;
}

let db = makeDb();
mock.module("./db/client", () => ({ getDb: () => db }));
mock.module("cloudflare:workers", () => ({ env: {} }));

const { env } = await import("./config/env");
const { app } = await import("./app");
const { networkOf } = await import("./middlewares/rateLimit");
const { signAdminToken } = await import("./utils/jwt");
const { hashPassword } = await import("./utils/password");
const { httpUrl } = await import("./utils/httpUrl");

const WEB = "https://web.test";
const boss = { email: "boss@example.com", password: "admin password" };

function send(path: string, body: unknown, headers: Record<string, string> = {}) {
  return app.request(`/api${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

const adminMe = (cookie: string) => app.request("/api/admin/auth/me", { headers: { cookie } });

async function loginAsBoss() {
  await db.insert(schema.adminUsers).values({ email: boss.email, passwordHash: await hashPassword(boss.password) });
  const res = await send("/admin/auth/login", boss);
  return res.headers.get("set-cookie")?.split(";")[0] ?? "";
}

beforeEach(() => {
  db = makeDb();
  Object.assign(env, { jwtSecret: "test-secret", resendApiKey: "", webBaseUrl: WEB, adminGoogleEmail: "" });
});

describe("contact form", () => {
  const message = { name: "Ali", email: "ali@example.com", message: "Salom" };

  test("takes five messages an hour from one address, others are unaffected", async () => {
    const from = (ip: string) => send("/contact", message, { "cf-connecting-ip": ip });
    for (let i = 0; i < 5; i++) expect((await from("1.1.1.1")).status).toBe(201);
    expect((await from("1.1.1.1")).status).toBe(429);
    expect((await from("2.2.2.2")).status).toBe(201);
    expect(await db.select().from(schema.contactMessages)).toHaveLength(6);
  });

  test("an invalid message is refused without using up an attempt", async () => {
    for (let i = 0; i < 6; i++) expect((await send("/contact", { ...message, email: "x" })).status).toBe(400);
    expect((await send("/contact", message)).status).toBe(201);
  });
});

test("one IPv6 network counts as one visitor", () => {
  expect(networkOf("2001:db8:1:2:aaaa::1")).toBe(networkOf("2001:db8:1:2:bbbb:1:2:3"));
  expect(networkOf("2001:db8::1")).toBe("2001:db8:0:0::/64");
  expect(networkOf("2001:db8:1:3::1")).not.toBe(networkOf("2001:db8:1:2::1"));
  expect(networkOf("1.2.3.4")).toBe("1.2.3.4");
});

describe("admin session", () => {
  test("ends when the password changes or the admin is removed", async () => {
    const cookie = await loginAsBoss();
    expect((await adminMe(cookie)).status).toBe(200);
    await db.update(schema.adminUsers).set({ passwordHash: await hashPassword("a new password") }).where(eq(schema.adminUsers.email, boss.email));
    expect((await adminMe(cookie)).status).toBe(401);
    await db.delete(schema.adminUsers);
    expect((await adminMe(cookie)).status).toBe(401);
  });

  test("a Google admin is let in only while the config names them", async () => {
    const cookie = `saidmurod_admin_session=${await signAdminToken(0, "owner@gmail.com")}`;
    expect((await adminMe(cookie)).status).toBe(401);
    env.adminGoogleEmail = "owner@gmail.com";
    expect((await adminMe(cookie)).status).toBe(200);
  });

  test("nothing is signed or accepted without a secret", async () => {
    const cookie = await loginAsBoss();
    env.jwtSecret = "";
    expect((await adminMe(cookie)).status).toBe(401);
    expect(signAdminToken(1, boss.email)).rejects.toThrow("JWT_SECRET");
  });

  test("form posts from another origin are refused", async () => {
    const cookie = await loginAsBoss();
    const upload = (origin: string) => {
      const body = new FormData();
      body.set("file", new File(["x"], "x.txt", { type: "text/plain" }));
      return app.request("/api/admin/blog/images", { method: "POST", headers: { cookie, origin }, body });
    };
    expect((await upload("https://blog.saidmurod.com")).status).toBe(403);
    // Past the origin check, refused only because it isn't an image.
    expect((await upload(WEB)).status).toBe(400);
  });
});

test("answers carry the protective headers, errors included", async () => {
  for (const path of ["/api/health", "/api/admin/users"]) {
    const { headers } = await app.request(path);
    expect(headers.get("x-content-type-options")).toBe("nosniff");
    expect(headers.get("x-frame-options")).toBe("DENY");
    expect(headers.get("strict-transport-security")).toBe("max-age=31536000");
    expect(headers.get("cross-origin-resource-policy")).toBe("same-site");
  }
});

test("links must be web addresses", () => {
  expect(httpUrl.safeParse("https://doi.org/10.1/x").success).toBe(true);
  expect(httpUrl.safeParse("javascript:alert(1)").success).toBe(false);
  expect(httpUrl.safeParse("data:text/html,x").success).toBe(false);
});
