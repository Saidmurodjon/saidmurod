import { Hono } from "hono";
import { corsMiddleware } from "./middlewares/cors";
import { errorHandler } from "./middlewares/errorHandler";
import { securityHeaders } from "./middlewares/securityHeaders";
import { routes } from "./routes";
import { mcpRoutes } from "./routes/mcp.routes";

export const app = new Hono();

app.use("*", securityHeaders);
app.use("*", corsMiddleware);
app.route("/api", routes);
app.route("/mcp", mcpRoutes);
app.onError(errorHandler);
