import { beforeEach, describe, expect, mock, test } from "bun:test";

// In-memory stand-in for the R2 bucket: only the calls cv.service makes.
const files = new Map<string, ArrayBuffer>();
const describeFile = (key: string) => {
  const bytes = files.get(key);
  return bytes ? { size: bytes.byteLength, uploaded: new Date(0) } : null;
};
mock.module("cloudflare:workers", () => ({
  env: {
    PRIVATE_FILES: {
      head: async (key: string) => describeFile(key),
      put: async (key: string, bytes: ArrayBuffer) => {
        files.set(key, bytes);
        return describeFile(key);
      },
      delete: async (key: string) => void files.delete(key),
    },
  },
}));

const { deleteCv, getCvInfo, saveCv } = await import("./cv.service");

beforeEach(() => files.clear());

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
});
