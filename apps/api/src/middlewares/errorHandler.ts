import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";

export function errorHandler(err: Error, c: Context) {
  if (err instanceof HTTPException) {
    return c.json({ error: { message: err.message, code: err.status } }, err.status);
  }
  console.error(err);
  return c.json({ error: { message: "Internal server error", code: 500 } }, 500);
}
