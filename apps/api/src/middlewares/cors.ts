import { cors } from "hono/cors";

const allowedOrigins = ["https://saidmurod.com", "https://blog.saidmurod.com", "http://localhost:5173"];

export const corsMiddleware = cors({
  origin: allowedOrigins,
  credentials: true,
});
