import { Hono } from "hono";
import { corsMiddleware } from "./middlewares/cors";
import { errorHandler } from "./middlewares/errorHandler";
import { routes } from "./routes";
import { mcpRoutes } from "./routes/mcp.routes";

export const app = new Hono();

app.use("*", corsMiddleware);
app.route("/api", routes);
app.route("/mcp", mcpRoutes);
app.onError(errorHandler);
