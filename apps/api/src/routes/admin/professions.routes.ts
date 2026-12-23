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

const slugField = z
  .string()
  .min(1)
  .regex(/^[a-z0-9-]+$/, "slug: only lowercase letters, numbers and hyphens");

// A page of this site ("/contact") or a web address; "javascript:…" would run as a script.
const ctaPath = z.string().regex(/^(\/(?![\/\\])|https?:\/\/)/i, "ctaPath: must start with / or https://");

const createProfessionSchema = z.object({
  slug: slugField,
  icon: z.string().min(1).default("code"),
  ctaPath: ctaPath.nullable().optional(),
  status: z.enum(["draft", "published"]).default("draft"),
  sortOrder: z.number().int().default(0),
  titleUz: z.string().min(1),
  titleEn: z.string().min(1),
  titleRu: z.string().min(1),
  shortDescriptionUz: z.string().min(1),
  shortDescriptionEn: z.string().min(1),
  shortDescriptionRu: z.string().min(1),
  detailIntroUz: z.string().min(1),
  detailIntroEn: z.string().min(1),
  detailIntroRu: z.string().min(1),
  skillsLabelUz: z.string().nullable().optional(),
  skillsLabelEn: z.string().nullable().optional(),
  skillsLabelRu: z.string().nullable().optional(),
  skillsUz: z.array(z.string()).optional(),
  skillsEn: z.array(z.string()).optional(),
  skillsRu: z.array(z.string()).optional(),
  noteUz: z.string().nullable().optional(),
  noteEn: z.string().nullable().optional(),
  noteRu: z.string().nullable().optional(),
  ctaLabelUz: z.string().nullable().optional(),
  ctaLabelEn: z.string().nullable().optional(),
  ctaLabelRu: z.string().nullable().optional(),
});

export const patchProfessionSchema = z.object({
  slug: slugField.optional(),
  icon: z.string().min(1).optional(),
  ctaPath: ctaPath.nullable().optional(),
  status: z.enum(["draft", "published"]).optional(),
  sortOrder: z.number().int().optional(),
  titleUz: z.string().min(1).optional(),
  titleEn: z.string().min(1).optional(),
  titleRu: z.string().min(1).optional(),
  shortDescriptionUz: z.string().min(1).optional(),
  shortDescriptionEn: z.string().min(1).optional(),
  shortDescriptionRu: z.string().min(1).optional(),
  detailIntroUz: z.string().min(1).optional(),
  detailIntroEn: z.string().min(1).optional(),
  detailIntroRu: z.string().min(1).optional(),
  skillsLabelUz: z.string().nullable().optional(),
  skillsLabelEn: z.string().nullable().optional(),
  skillsLabelRu: z.string().nullable().optional(),
  skillsUz: z.array(z.string()).optional(),
  skillsEn: z.array(z.string()).optional(),
  skillsRu: z.array(z.string()).optional(),
  noteUz: z.string().nullable().optional(),
  noteEn: z.string().nullable().optional(),
  noteRu: z.string().nullable().optional(),
  ctaLabelUz: z.string().nullable().optional(),
  ctaLabelEn: z.string().nullable().optional(),
  ctaLabelRu: z.string().nullable().optional(),
});

export const adminProfessionsRoutes = new Hono()
  .use("*", requireAdminAuth)
  .get("/", listAllProfessions)
  .post("/", zValidator("json", createProfessionSchema), postProfession)
  .patch("/:id", zValidator("json", patchProfessionSchema), patchProfession)
  .delete("/:id", removeProfession);
