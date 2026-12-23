// The key inside the CV link that the owner sends to a person who asked for it.
import { sign, verify } from "hono/jwt";
import type { CvAccess } from "@saidmurod/shared";
import { getJwtSecret } from "./jwt";

export const CV_LINK_DAYS = 14;

// Not the bare JWT_SECRET: that one signs admin sessions, and a key that goes
// out by email must never be able to pass for one.
const cvSecret = () => `cv:${getJwtSecret()}`;

export function signCvToken(access: "view" | "download"): Promise<string> {
  return sign({ access, exp: Math.floor(Date.now() / 1000) + CV_LINK_DAYS * 24 * 60 * 60 }, cvSecret(), "HS256");
}

// Null for a missing, expired or forged key alike: the visitor can ask again.
export async function readCvToken(token: string | undefined): Promise<CvAccess> {
  if (!token) return null;
  const payload = await verify(token, cvSecret(), "HS256").catch(() => null);
  return payload?.access === "view" || payload?.access === "download" ? payload.access : null;
}
