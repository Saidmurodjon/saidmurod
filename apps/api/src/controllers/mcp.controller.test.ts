// The Claude connector end to end through the app: key check, tools, and the
// reply email, on an in-memory database and without any network.
import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";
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
const stored = new Map<string, string | undefined>();
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0, 0]);
mock.module("../db/client", () => ({ getDb: () => db }));
mock.module("cloudflare:workers", () => ({ env: {} }));

const { env: workerEnv } = await import("cloudflare:workers");
const { env } = await import("../config/env");
const { app } = await import("../app");
const { signAdminToken } = await import("../utils/jwt");
const realFetch = globalThis.fetch;

function rpc(method: string, params: unknown = {}, authorization = "Bearer test-key") {
  return app.request("/mcp", {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream", authorization },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
}

interface ToolResult {
  isError?: boolean;
  content: { text: string }[];
}

async function call(name: string, args: unknown = {}) {
  const { result } = (await (await rpc("tools/call", { name, arguments: args })).json()) as { result: ToolResult };
  const text = result.content[0]!.text;
  return { isError: result.isError ?? false, text, data: result.isError ? null : JSON.parse(text) };
}

beforeEach(() => {
  db = makeDb();
  Object.assign(env, { mcpToken: "test-key", resendApiKey: "re_test", apiBaseUrl: "https://api.test", jwtSecret: "jwt-secret" });
  stored.clear();
  Object.assign(workerEnv, {
    BLOG_IMAGES_PUBLIC_URL: "https://img.test",
    BLOG_IMAGES: { put: async (key: string, _body: unknown, options?: R2PutOptions) => stored.set(key, (options?.httpMetadata as R2HTTPMetadata).contentType) },
  });
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

describe("/mcp", () => {
  test("refuses a missing or wrong key, and everyone when no key is set", async () => {
    expect((await rpc("tools/list", {}, "")).status).toBe(401);
    expect((await rpc("tools/list", {}, "Bearer wrong")).status).toBe(401);
    env.mcpToken = "";
    expect((await rpc("tools/list", {}, "Bearer ")).status).toBe(503);
  });

  test("answers GET with 405", async () => {
    expect((await app.request("/mcp", { headers: { authorization: "Bearer test-key" } })).status).toBe(405);
  });

  test("offers no delete tool and marks every tool as reading or writing", async () => {
    const { result } = (await (await rpc("tools/list")).json()) as {
      result: { tools: { name: string; title?: string; annotations?: { readOnlyHint?: boolean } }[] };
    };
    expect(result.tools.length).toBeGreaterThan(0);
    for (const tool of result.tools) {
      expect(tool.name).not.toMatch(/delete|remove/);
      expect(tool.title).toBeString();
      expect(tool.annotations?.readOnlyHint).toBe(/^(list|get)_/.test(tool.name));
    }
  });

  test("a post starts as a draft, and editing a published one doesn't unpublish it", async () => {
    const { data: post } = await call("create_blog_post", { title: "Sinov", content: "<p>a</p>" });
    expect(post.status).toBe("draft");
    await call("update_blog_post", { id: post.id, status: "published" });
    const { data: edited } = await call("update_blog_post", { id: post.id, title: "Yangi" });
    expect(edited).toMatchObject({ title: "Yangi", status: "published", content: "<p>a</p>" });
  });

  test("reports invalid arguments and unknown ids as tool errors", async () => {
    expect((await call("create_blog_post", { title: "" })).isError).toBe(true);
    expect(await call("update_blog_post", { id: 999, title: "x" })).toMatchObject({ isError: true, text: "Nothing with this id exists" });
  });

  test("replies to the original sender once; a failed email stays unanswered", async () => {
    await db.insert(schema.contactMessages).values({ name: "Ali", email: "ali@example.com", message: "Salom" });
    const sent: { to: string }[] = [];
    let ok = false;
    globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
      sent.push(JSON.parse(String(init?.body)));
      return ok ? Response.json({ id: "1" }) : Response.json({ name: "x", message: "down" }, { status: 422 });
    }) as unknown as typeof fetch;

    expect((await call("reply_to_message", { id: 1, message: "Javob" })).isError).toBe(true);
    expect((await call("list_messages", { onlyUnanswered: true })).data).toHaveLength(1);
    ok = true;
    expect((await call("reply_to_message", { id: 1, message: "Javob" })).data.replyText).toBe("Javob");
    expect((await call("reply_to_message", { id: 1, message: "Javob" })).isError).toBe(true);
    expect(sent.map((mail) => mail.to)).toEqual(["ali@example.com", "ali@example.com"]);
    expect((await call("list_messages", { onlyUnanswered: true })).data).toHaveLength(0);
  });

  test("copies a web image, but nothing that only claims to be one", async () => {
    globalThis.fetch = (async () => new Response(PNG)) as unknown as typeof fetch;
    const { data } = await call("import_image", { url: "https://example.com/a" });
    expect(data.url).toMatch(/^https:\/\/img\.test\/posts\/[\w-]+\.png$/);
    expect([...stored.values()]).toEqual(["image/png"]);

    globalThis.fetch = (async () => new Response("<svg/>", { headers: { "content-type": "image/png" } })) as unknown as typeof fetch;
    expect((await call("import_image", { url: "https://example.com/a" })).isError).toBe(true);
    expect((await call("import_image", { url: "http://example.com/a" })).isError).toBe(true);
    expect(stored.size).toBe(1);
  });

  test("an upload link takes images only, up to the size limit, and can't be forged", async () => {
    const { data } = await call("create_image_upload");
    const path = new URL(data.uploadUrl).pathname;
    const put = (to: string, body: BodyInit) => app.request(to, { method: "PUT", body });

    const res = await put(path, PNG);
    expect(res.status).toBe(201);
    expect(((await res.json()) as { data: { url: string } }).data.url).toEndWith(".png");
    expect((await put(path, "text")).status).toBe(400);
    const tooBig = new Uint8Array(8 * 1024 * 1024 + 1);
    tooBig.set(PNG);
    expect((await put(path, tooBig)).status).toBe(400);
    expect((await put(`${path}x`, PNG)).status).toBe(401);
    // An admin session token is signed with another secret and is no upload link.
    expect((await put(`/mcp/images/${await signAdminToken(1, "a@b.uz")}`, PNG)).status).toBe(401);
    env.mcpToken = "rotated";
    expect((await put(path, PNG)).status).toBe(401);
    expect(stored.size).toBe(1);
  });
});
