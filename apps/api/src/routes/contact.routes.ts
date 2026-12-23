import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { submitContactMessage } from "../controllers/contact.controller";
import { rateLimit } from "../middlewares/rateLimit";

const contactSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().trim().max(254).email(),
  subject: z.string().max(200).optional(),
  message: z.string().min(1).max(4000),
});

// Each message is stored and emailed, so an unlimited form would let a bot fill
// both. After validation, so a mistyped email doesn't use up an attempt.
export const contactRoutes = new Hono().post(
  "/",
  zValidator("json", contactSchema),
  rateLimit({ name: "contact", windowMinutes: 60, max: 5 }),
  submitContactMessage,
);
