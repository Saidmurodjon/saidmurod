import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { login, logout, me } from "../../controllers/admin/auth.controller";
import { requireAdminAuth } from "../../middlewares/requireAdminAuth";
import { rateLimit } from "../../middlewares/rateLimit";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const loginRateLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });

export const adminAuthRoutes = new Hono()
  .post("/login", loginRateLimit, zValidator("json", loginSchema), login)
  .post("/logout", logout)
  .get("/me", requireAdminAuth, me);
