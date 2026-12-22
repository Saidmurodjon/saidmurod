import type { Context, Next } from "hono";
import { z } from "zod";
import { authError } from "../utils/authError";

// CSRF guard for cookie-based endpoints. A form on another site can't send
// application/json, and a script there needs a CORS preflight that cors.ts
// only grants to our own origins. Also used on routes without a body (sign-out).
export async function requireJson(c: Context, next: Next) {
  const type = c.req.header("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (type !== "application/json") throw authError("bad_request");
  await next();
}

// Validates the body like zValidator, but answers with the stable codes the
// sign-in pages translate. zValidator can't be used here: it reports malformed
// JSON in its own words and skips the body when the content type is wrong.
export function jsonBody<Schema extends z.ZodTypeAny>(schema: Schema) {
  return async (c: Context, next: Next) => {
    const raw: unknown = await c.req.json().catch(() => null);
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      // Only a wrong length is "weak"; if anything else is off too, or the
      // password isn't text at all, the request itself is malformed.
      const isWeakPassword = parsed.error.issues.every(
        (issue) => issue.path[0] === "password" && (issue.code === "too_small" || issue.code === "too_big"),
      );
      throw authError(isWeakPassword ? "weak_password" : "bad_request");
    }
    c.req.addValidatedData("json", parsed.data);
    await next();
  };
}
