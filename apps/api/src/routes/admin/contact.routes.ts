import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import {
  cancelSentCvLink,
  listContactMessages,
  listSentCvLinks,
  replyToContactMessage,
  sendCvLinkToSender,
} from "../../controllers/admin/contact.controller";
import { requireAdminAuth } from "../../middlewares/requireAdminAuth";

export const contactReplySchema = z.object({
  message: z.string().min(1).max(4000),
});

// "download" also lets the person save the PDF; "view" only shows it on the site.
const cvLinkSchema = z.object({ access: z.enum(["view", "download"]) });

export const adminContactRoutes = new Hono()
  .use("*", requireAdminAuth)
  .get("/", listContactMessages)
  .post("/:id/reply", zValidator("json", contactReplySchema), replyToContactMessage)
  .post("/:id/cv", zValidator("json", cvLinkSchema), sendCvLinkToSender)
  .get("/cv-links", listSentCvLinks)
  .delete("/:id/cv", cancelSentCvLink);
