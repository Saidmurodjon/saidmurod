// Guards /mcp, the connector Claude and Claude Duet use to manage the site.
import type { Context, Next } from "hono";
import { HTTPException } from "hono/http-exception";
import { env } from "../config/env";
import { sha256 } from "../utils/token";

// One long random key instead of the admin cookie: Claude calls from Anthropic's
// servers, not from the owner's browser. Changing the MCP_TOKEN secret cuts off
// every connection at once. Hashes are compared so that response time reveals
// nothing about how much of a guess was right.
export async function requireMcpToken(c: Context, next: Next) {
  if (!env.mcpToken) throw new HTTPException(503, { message: "Claude connector is not configured" });
  const given = c.req.header("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim() ?? "";
  if ((await sha256(given)) !== (await sha256(env.mcpToken))) {
    throw new HTTPException(401, { message: "Invalid connector key" });
  }
  await next();
}
