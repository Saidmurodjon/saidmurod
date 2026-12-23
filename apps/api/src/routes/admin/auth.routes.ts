import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { login, logout, me } from "../../controllers/admin/auth.controller";
import { requireAdminAuth } from "../../middlewares/requireAdminAuth";
import { rateLimit } from "../../middlewares/rateLimit";

const loginSchema = z.object({
  email: z.string().max(254).email(),
  // The cap only keeps absurd input away from the hash function.
  password: z.string().min(1).max(1024),
});

const loginRateLimit = rateLimit({ name: "adminlogin", windowMinutes: 15, max: 10 });

export const adminAuthRoutes = new Hono()
  .post("/login", loginRateLimit, zValidator("json", loginSchema), login)
  .post("/logout", logout)
  .get("/me", requireAdminAuth, me);
