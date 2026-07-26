import { sign, verify } from "hono/jwt";
import { env } from "../config/env";

const SEVEN_DAYS_SECONDS = 60 * 60 * 24 * 7;
const ALG = "HS256" as const;

export type AdminTokenPayload = {
  [key: string]: unknown;
  sub: number;
  email: string;
  exp: number;
};

export function signAdminToken(adminId: number, email: string) {
  const payload: AdminTokenPayload = {
    sub: adminId,
    email,
    exp: Math.floor(Date.now() / 1000) + SEVEN_DAYS_SECONDS,
  };
  return sign(payload, env.jwtSecret, ALG);
}

export async function verifyAdminToken(token: string): Promise<AdminTokenPayload> {
  const payload = await verify(token, env.jwtSecret, ALG);
  return payload as AdminTokenPayload;
}
