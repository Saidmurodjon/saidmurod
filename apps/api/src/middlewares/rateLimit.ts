import type { Context, Next } from "hono";
import { HTTPException } from "hono/http-exception";

// In-memory limiter — resets per process. Fine for a single Bun server;
// swap for a KV/Durable Object backed limiter before relying on this on
// Cloudflare Workers, where isolates don't share memory.
const attempts = new Map<string, { count: number; resetAt: number }>();

export function rateLimit({ windowMs, max }: { windowMs: number; max: number }) {
  return async (c: Context, next: Next) => {
    const key = c.req.header("cf-connecting-ip") ?? c.req.header("x-forwarded-for") ?? "unknown";
    const now = Date.now();
    const entry = attempts.get(key);

    if (!entry || entry.resetAt < now) {
      attempts.set(key, { count: 1, resetAt: now + windowMs });
    } else {
      entry.count += 1;
      if (entry.count > max) {
        throw new HTTPException(429, { message: "Too many attempts, try again later" });
      }
    }
    await next();
  };
}
