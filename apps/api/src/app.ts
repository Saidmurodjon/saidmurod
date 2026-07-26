import { Hono } from "hono";
import { corsMiddleware } from "./middlewares/cors";
import { errorHandler } from "./middlewares/errorHandler";
import { routes } from "./routes";

export const app = new Hono();

app.use("*", corsMiddleware);
app.route("/api", routes);
app.onError(errorHandler);
