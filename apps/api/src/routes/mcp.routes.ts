// MCP endpoint (https://api.saidmurod.com/mcp) added to Claude as a custom connector.
import { Hono } from "hono";
import { handleMcp, putImage } from "../controllers/mcp.controller";
import { requireMcpToken } from "../middlewares/requireMcpToken";

// Only POST: the server keeps no sessions and never pushes messages, and the MCP
// spec asks for a 405 on the GET and DELETE requests that would need them.
// Tool arguments are validated by the MCP SDK against each tool's schema.
export const mcpRoutes = new Hono()
  // Before the key check: the signed token in the address is the permission here.
  .put("/images/:token", putImage)
  .use("*", requireMcpToken)
  .post("/", handleMcp)
  .all("/", (c) => c.json({ error: { message: "Method not allowed", code: 405 } }, 405, { Allow: "POST" }));
