import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import {
  listAllProfessions,
  postProfession,
  patchProfession,
  removeProfession,
} from "../../controllers/admin/professions.controller";
import { requireAdminAuth } from "../../middlewares/requireAdminAuth";

const createSchema = z.object({
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "slug: only lowercase letters, numbers and hyphens"),
  title: z.string().min(1),
  shortDescription: z.string().min(1),
  icon: z.string().min(1).default("code"),
  detailIntro: z.string().min(1),
  skillsLabel: z.string().nullable().optional(),
  skills: z.array(z.string()).default([]),
  note: z.string().nullable().optional(),
  ctaLabel: z.string().nullable().optional(),
  ctaPath: z.string().nullable().optional(),
  status: z.enum(["draft", "published"]).default("draft"),
  sortOrder: z.number().int().default(0),
});

const patchSchema = z.object({
  title: z.string().min(1).optional(),
  shortDescription: z.string().min(1).optional(),
  icon: z.string().min(1).optional(),
  detailIntro: z.string().min(1).optional(),
  skillsLabel: z.string().nullable().optional(),
  skills: z.array(z.string()).optional(),
  note: z.string().nullable().optional(),
  ctaLabel: z.string().nullable().optional(),
  ctaPath: z.string().nullable().optional(),
  status: z.enum(["draft", "published"]).optional(),
  sortOrder: z.number().int().optional(),
});

export const adminProfessionsRoutes = new Hono()
  .use("*", requireAdminAuth)
  .get("/", listAllProfessions)
  .post("/", zValidator("json", createSchema), postProfession)
  .patch("/:id", zValidator("json", patchSchema), patchProfession)
  .delete("/:id", removeProfession);
