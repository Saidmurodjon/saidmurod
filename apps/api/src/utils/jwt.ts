import { sign, verify } from "hono/jwt";
import { env } from "../config/env";

const SEVEN_DAYS_SECONDS = 60 * 60 * 24 * 7;
const ALG = "HS256" as const;

export type AdminTokenPayload = {
  [key: string]: unknown;
  sub: number;
  email: string;
  // Hash of the password hash at sign-in (see isAdminSessionCurrent); absent for Google.
  stamp?: string;
  exp: number;
};

// Refuses to work without a secret: tokens signed with an empty one could be
// forged by anybody.
export function getJwtSecret(): string {
  if (!env.jwtSecret) throw new Error("JWT_SECRET is not set");
  return env.jwtSecret;
}

export async function signAdminToken(adminId: number, email: string, stamp?: string) {
  const payload: AdminTokenPayload = {
    sub: adminId,
    email,
    ...(stamp ? { stamp } : {}),
    exp: Math.floor(Date.now() / 1000) + SEVEN_DAYS_SECONDS,
  };
  return sign(payload, getJwtSecret(), ALG);
}

export async function verifyAdminToken(token: string): Promise<AdminTokenPayload> {
  const payload = await verify(token, getJwtSecret(), ALG);
  return payload as AdminTokenPayload;
}
