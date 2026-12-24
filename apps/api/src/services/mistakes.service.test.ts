import { beforeEach, describe, expect, mock, test } from "bun:test";

// Only the calls this service makes are stubbed; drizzle's own SQL isn't tested here.
let inserted: Record<string, unknown>[] = [];
let updateResult: Record<string, unknown>[] = [];
let lastSet: Record<string, unknown> = {};
mock.module("../db/client", () => ({
  getDb: () => ({
    insert: () => ({ values: async (row: Record<string, unknown>) => void inserted.push(row) }),
    update: () => ({
      set: (values: Record<string, unknown>) => {
        lastSet = values;
        return { where: () => ({ returning: async () => updateResult }) };
      },
    }),
  }),
}));

const { createMistakeReport, setMistakeResolved } = await import("./mistakes.service");
const { mistakeSchema } = await import("../routes/mistakes.routes");

beforeEach(() => {
  inserted = [];
  updateResult = [];
});

describe("mistakes.service", () => {
  test("stores missing and empty fields as null", async () => {
    await createMistakeReport({ pagePath: "/uz/about", quote: "xatto", comment: "" });
    expect(inserted).toEqual([{ pagePath: "/uz/about", quote: "xatto", context: null, comment: null }]);
  });

  test("resolving sets a date and reopening clears it", async () => {
    updateResult = [{ id: 1 }];
    await setMistakeResolved(1, true);
    expect(lastSet.resolvedAt).toBeInstanceOf(Date);
    await setMistakeResolved(1, false);
    expect(lastSet.resolvedAt).toBeNull();
  });

  test("returns null for an unknown report", async () => {
    expect(await setMistakeResolved(99, true)).toBeNull();
  });
});

describe("mistakeSchema", () => {
  const passes = (body: unknown) => mistakeSchema.safeParse(body).success;

  test("needs a quote or a comment", () => {
    expect(passes({ pagePath: "/en", quote: "teh" })).toBe(true);
    expect(passes({ pagePath: "/en", comment: "The button does nothing" })).toBe(true);
    expect(passes({ pagePath: "/en", quote: "  " })).toBe(false);
  });

  test("accepts only a path on this site, without a query", () => {
    for (const pagePath of ["//evil.com", "/\\evil.com", "https://evil.com", "javascript:alert(1)", "/en/cv?access=key"]) {
      expect(passes({ pagePath, quote: "teh" })).toBe(false);
    }
  });
});
