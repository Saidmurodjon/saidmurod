import { describe, expect, test } from "bun:test";
import { isAdminGoogleEmail } from "./adminGoogle";

describe("isAdminGoogleEmail", () => {
  test("accepts the configured Google address, whatever its case", () => {
    expect(isAdminGoogleEmail("google", "owner@example.com", " Owner@Example.com ")).toBe(true);
  });
  test("refuses other addresses and other providers", () => {
    expect(isAdminGoogleEmail("google", "other@example.com", "owner@example.com")).toBe(false);
    expect(isAdminGoogleEmail("github", "owner@example.com", "owner@example.com")).toBe(false);
  });
  test("matches nobody when the setting is missing", () => {
    expect(isAdminGoogleEmail("google", "", "")).toBe(false);
  });
});
