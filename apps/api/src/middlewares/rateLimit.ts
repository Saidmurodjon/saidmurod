import type { Context, Next } from "hono";
import { HTTPException } from "hono/http-exception";
import { isThrottled } from "../services/throttle.service";

// Only Cloudflare's own header is trusted: x-forwarded-for can be sent by the
// client, who could then get a fresh limit with every request.
export function clientIp(c: Context): string {
  return networkOf(c.req.header("cf-connecting-ip") ?? "local");
}

// One IPv6 customer gets at least a /64, i.e. billions of addresses, and could
// use a new one for every request. The first four groups name the customer.
export function networkOf(ip: string): string {
  if (!ip.includes(":") || ip.includes(".")) return ip;
  const [head = "", tail] = ip.toLowerCase().split("::");
  const groups = head.split(":").filter(Boolean);
  if (tail !== undefined) {
    const after = tail.split(":").filter(Boolean);
    while (groups.length + after.length < 8) groups.push("0");
    groups.push(...after);
  }
  return `${groups.slice(0, 4).join(":")}::/64`;
}

// Per-IP limit, counted in D1 so that it holds across Worker isolates. `name`
// keeps the counters of different endpoints apart. The admin panel shows the
// message as is; visitor routes pass a code that the web app translates.
export function rateLimit(options: { name: string; windowMinutes: number; max: number; message?: string }) {
  return async (c: Context, next: Next) => {
    if (await isThrottled(`${options.name}:${clientIp(c)}`, options.max, options.windowMinutes)) {
      throw new HTTPException(429, { message: options.message ?? "Too many attempts, try again later" });
    }
    await next();
  };
}
