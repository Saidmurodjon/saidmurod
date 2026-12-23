import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import {
  listAllProfileLinks,
  postProfileLink,
  patchProfileLink,
  removeProfileLink,
} from "../../controllers/admin/researchProfileLinks.controller";
import { requireAdminAuth } from "../../middlewares/requireAdminAuth";
import { httpUrl } from "../../utils/httpUrl";

const createProfileLinkSchema = z.object({
  label: z.string().min(1),
  href: httpUrl,
  mono: z.string().min(1).max(3),
  tone: z.enum(["accent", "pulse"]).default("accent"),
  sub: z.string().nullable().optional(),
  status: z.enum(["draft", "published"]).default("draft"),
  sortOrder: z.number().int().default(0),
});

export const patchProfileLinkSchema = z.object({
  label: z.string().min(1).optional(),
  href: httpUrl.optional(),
  mono: z.string().min(1).max(3).optional(),
  tone: z.enum(["accent", "pulse"]).optional(),
  sub: z.string().nullable().optional(),
  status: z.enum(["draft", "published"]).optional(),
  sortOrder: z.number().int().optional(),
});

export const adminResearchProfileLinksRoutes = new Hono()
  .use("*", requireAdminAuth)
  .get("/", listAllProfileLinks)
  .post("/", zValidator("json", createProfileLinkSchema), postProfileLink)
  .patch("/:id", zValidator("json", patchProfileLinkSchema), patchProfileLink)
  .delete("/:id", removeProfileLink);
