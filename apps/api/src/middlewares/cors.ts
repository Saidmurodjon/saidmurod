import { cors } from "hono/cors";
import { env } from "../config/env";

// The web app's address comes from config: localhost is allowed only while the
// API itself runs locally, not in production, where any program on the owner's
// machine that serves localhost:5173 could otherwise use the admin cookie.
export const corsMiddleware = cors({
  origin: [env.webBaseUrl, "https://blog.saidmurod.com"],
  credentials: true,
});
