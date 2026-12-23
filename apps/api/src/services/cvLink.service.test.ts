// CV links end to end through the app: sending, opening, device limit, cancelling.
import { afterAll, beforeEach, describe, expect, mock, test } from "bun:test";
import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import * as schema from "../db/schema";

function makeDb() {
  const db = drizzle(new Database(":memory:"), { schema });
  migrate(db, { migrationsFolder: `${import.meta.dir}/../../drizzle` });
  return db;
}

let db = makeDb();
mock.module("../db/client", () => ({ getDb: () => db }));
mock.module("cloudflare:workers", () => ({ env: {} }));

const { env: workerEnv } = await import("cloudflare:workers");
const { env } = await import("../config/env");
const { app } = await import("../app");
const { signAdminToken } = await import("../utils/jwt");
const realFetch = globalThis.fetch;
afterAll(() => void (globalThis.fetch = realFetch));

const json = { "content-type": "application/json" };
let admin = "";
let mail = "";
let mailWorks = true;

beforeEach(async () => {
  db = makeDb();
  Object.assign(env, { jwtSecret: "test-secret", resendApiKey: "re_test", webBaseUrl: "https://web.test", adminGoogleEmail: "owner@gmail.com" });
  Object.assign(workerEnv, { PRIVATE_FILES: { get: async () => ({ body: "%PDF-1.7", size: 8 }) } });
  admin = `saidmurod_admin_session=${await signAdminToken(0, "owner@gmail.com")}`;
  mailWorks = true;
  globalThis.fetch = Object.assign(
    async (_url: unknown, init?: RequestInit) => {
      mail = String(init?.body);
      return mailWorks ? Response.json({ id: "1" }) : Response.json({ message: "down", name: "application_error" }, { status: 500 });
    },
    { preconnect: realFetch.preconnect },
  ) as typeof fetch;
  await db.insert(schema.contactMessages).values({ name: "Ali", email: "ali@example.com", message: "CV" });
});

const send = (access: string, cookie = admin) =>
  app.request("/api/admin/contact/1/cv", { method: "POST", headers: { ...json, cookie }, body: JSON.stringify({ access }) });

async function getKey(access: string) {
  expect((await send(access)).status).toBe(200);
  return /access=([\w-]+)/.exec(mail)?.[1] ?? "";
}

// One browser: keeps its cookie between calls.
function browser() {
  let cookie = "";
  return {
    async open(key: string) {
      const res = await app.request("/api/cv/open", { method: "POST", headers: { ...json, cookie }, body: JSON.stringify({ access: key }) });
      cookie = res.headers.get("set-cookie")?.split(";")[0] ?? cookie;
      return ((await res.json()) as { data: string }).data;
    },
    file: (query: string) => app.request(`/api/cv/file?${query}`, { headers: { cookie } }),
  };
}

describe("CV links", () => {
  test("nobody gets the file without a link, and only the admin can send one", async () => {
    const visitor = browser();
    expect(await visitor.open("forged")).toBe("invalid");
    expect((await visitor.file("")).status).toBe(403);
    expect((await visitor.file("access=forged&download=1")).status).toBe(403);
    expect((await app.request("/api/admin/cv/file")).status).toBe(401);
    expect((await send("view", "")).status).toBe(401);
  });

  test("a view link shows the CV but doesn't download it; a download link does both", async () => {
    const visitor = browser();
    const view = await getKey("view");
    expect(await visitor.open(view)).toBe("view");
    expect((await visitor.file(`access=${view}`)).status).toBe(200);
    expect((await visitor.file(`access=${view}&download=1`)).status).toBe(403);

    const download = await getKey("download");
    // The new link replaced the first one.
    expect((await visitor.file(`access=${view}`)).status).toBe(403);
    expect(await visitor.open(download)).toBe("download");
    expect((await visitor.file(`access=${download}&download=1`)).headers.get("content-disposition")).toStartWith("attachment");
  });

  test("a link opens on three devices, and those keep working", async () => {
    const key = await getKey("view");
    const first = browser();
    for (const device of [first, browser(), browser()]) expect(await device.open(key)).toBe("view");
    const fourth = browser();
    expect(await fourth.open(key)).toBe("too_many_devices");
    expect((await fourth.file(`access=${key}`)).status).toBe(403);
    expect(await first.open(key)).toBe("view");
  });

  test("the address alone isn't enough: another browser has to take a place first", async () => {
    const key = await getKey("view");
    await browser().open(key);
    expect((await browser().file(`access=${key}`)).status).toBe(403);
  });

  test("cancelling or expiry closes it at once", async () => {
    const key = await getKey("view");
    const visitor = browser();
    await visitor.open(key);
    const cancel = await app.request("/api/admin/contact/1/cv", { method: "DELETE", headers: { cookie: admin, origin: env.webBaseUrl } });
    expect(cancel.status).toBe(200);
    expect((await visitor.file(`access=${key}`)).status).toBe(403);

    const second = await getKey("view");
    await visitor.open(second);
    await db.update(schema.cvLinks).set({ expiresAt: new Date(0) });
    expect((await visitor.file(`access=${second}`)).status).toBe(403);
  });

  test("a failed email isn't recorded as an answer", async () => {
    mailWorks = false;
    expect((await send("view")).status).toBe(500);
    expect((await db.select().from(schema.contactMessages))[0]?.repliedAt).toBeNull();
    expect(await db.select().from(schema.cvLinks)).toHaveLength(0);
  });
});
