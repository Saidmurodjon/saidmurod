import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { submitContactMessage } from "../controllers/contact.controller";

const contactSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  subject: z.string().max(200).optional(),
  message: z.string().min(1).max(4000),
});

export const contactRoutes = new Hono().post("/", zValidator("json", contactSchema), submitContactMessage);
