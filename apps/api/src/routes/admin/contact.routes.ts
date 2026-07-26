import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { listContactMessages, replyToContactMessage } from "../../controllers/admin/contact.controller";
import { requireAdminAuth } from "../../middlewares/requireAdminAuth";

const replySchema = z.object({
  message: z.string().min(1).max(4000),
});

export const adminContactRoutes = new Hono()
  .use("*", requireAdminAuth)
  .get("/", listContactMessages)
  .post("/:id/reply", zValidator("json", replySchema), replyToContactMessage);
