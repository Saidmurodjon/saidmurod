import { beforeEach, describe, expect, mock, test } from "bun:test";

// In-memory stand-in for the R2 bucket: only the calls cv.service makes.
const files = new Map<string, ArrayBuffer>();
const describeFile = (key: string) => ({ key, size: files.get(key)?.byteLength ?? 0, uploaded: new Date(0) });
mock.module("cloudflare:workers", () => ({
  env: {
    BLOG_IMAGES: {
      list: async ({ prefix }: { prefix: string }) => ({
        objects: [...files.keys()].filter((key) => key.startsWith(prefix)).map(describeFile),
      }),
      get: async (key: string) => ({ ...describeFile(key), body: files.get(key) }),
      put: async (key: string, bytes: ArrayBuffer) => {
        files.set(key, bytes);
        return describeFile(key);
      },
      delete: async (keys: string[]) => keys.forEach((key) => files.delete(key)),
    },
  },
}));

const { deleteCv, getCvInfo, saveCv } = await import("./cv.service");

const { env } = await import("../config/env");
const { app } = await import("../app");
const { signCvToken } = await import("../utils/cvToken");
const { signAdminToken } = await import("../utils/jwt");

beforeEach(() => {
  files.clear();
  env.jwtSecret = "test-secret";
});

describe("cv.service", () => {
  test("a new upload replaces the previous CV", async () => {
    await saveCv(new File(["%PDF-1.7 first"], "a.pdf"));
    await saveCv(new File(["%PDF-1.7 second one"], "b.pdf"));
    expect(files.size).toBe(1);
    expect((await getCvInfo())?.size).toBe("%PDF-1.7 second one".length);
  });

  test("refuses a file that only claims to be a PDF and keeps the current CV", async () => {
    await saveCv(new File(["%PDF-1.7"], "cv.pdf"));
    expect(await saveCv(new File(["<html>"], "cv.pdf", { type: "application/pdf" }))).toBeNull();
    expect((await getCvInfo())?.size).toBe(8);
  });

  test("reports no CV after deletion", async () => {
    await saveCv(new File(["%PDF-1.7"], "cv.pdf"));
    await deleteCv();
    expect(await getCvInfo()).toBeNull();
  });

  test("the stored name can't be guessed: the bucket is public", async () => {
    files.set("cv/cv.pdf", new ArrayBuffer(1));
    await saveCv(new File(["%PDF-1.7"], "cv.pdf"));
    expect([...files.keys()]).toEqual([expect.stringMatching(/^cv\/[0-9a-f-]{36}\.pdf$/)]);
  });
});

describe("/api/cv", () => {
  const file = (query: string) => app.request(`/api/cv/file?${query}`);
  const accessOf = async (query: string) =>
    ((await (await app.request(`/api/cv?${query}`)).json()) as { data: { access: string | null } }).data.access;

  beforeEach(async () => void (await saveCv(new File(["%PDF-1.7"], "cv.pdf"))));

  test("nobody gets the file without the owner's link", async () => {
    expect(await accessOf("")).toBeNull();
    expect((await file("")).status).toBe(403);
    expect((await file("download=1")).status).toBe(403);
    expect((await file("access=forged")).status).toBe(403);
    // Signed with the secret itself, so it must not count as a CV link.
    expect((await file(`access=${await signAdminToken(1, "a@b.uz")}`)).status).toBe(403);
    expect((await app.request("/api/admin/cv/file")).status).toBe(401);
  });

  test("a view link shows the CV but doesn't download it", async () => {
    const key = `access=${await signCvToken("view")}`;
    expect(await accessOf(key)).toBe("view");
    expect((await file(key)).status).toBe(200);
    expect((await file(`${key}&download=1`)).status).toBe(403);
  });

  test("a download link does both", async () => {
    const res = await file(`access=${await signCvToken("download")}&download=1`);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-disposition")).toStartWith("attachment");
  });

  test("a CV link is not an admin session", async () => {
    const cookie = `saidmurod_admin_session=${await signCvToken("download")}`;
    expect((await app.request("/api/admin/auth/me", { headers: { cookie } })).status).toBe(401);
  });
});
