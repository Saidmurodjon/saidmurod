import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { listAllPublications, syncPublications, postPublication, patchPublication, removePublication } from "../../controllers/admin/publications.controller";
import { requireAdminAuth } from "../../middlewares/requireAdminAuth";
import { httpUrl } from "../../utils/httpUrl";

export const createPublicationSchema = z.object({
  title: z.string().min(1),
  authors: z.string().min(1),
  venue: z.string().min(1),
  year: z.number().int(),
  url: httpUrl.nullable().optional(),
  citationCount: z.number().int().default(0),
  // Unlike the DB column default (published, so the migration didn't hide
  // existing rows), new admin-created publications start as drafts — same
  // convention as portfolio_items/professions.
  status: z.enum(["draft", "published"]).default("draft"),
  sortOrder: z.number().int().default(0),
});

export const patchPublicationSchema = z.object({
  title: z.string().min(1).optional(),
  authors: z.string().min(1).optional(),
  venue: z.string().min(1).optional(),
  year: z.number().int().optional(),
  url: httpUrl.nullable().optional(),
  citationCount: z.number().int().optional(),
  status: z.enum(["draft", "published"]).optional(),
  sortOrder: z.number().int().optional(),
});

export const adminPublicationsRoutes = new Hono()
  .use("*", requireAdminAuth)
  .get("/", listAllPublications)
  .post("/", zValidator("json", createPublicationSchema), postPublication)
  .post("/sync", syncPublications)
  .patch("/:id", zValidator("json", patchPublicationSchema), patchPublication)
  .delete("/:id", removePublication);
