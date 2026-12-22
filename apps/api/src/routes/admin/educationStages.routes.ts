import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import {
  listAllEducationStages,
  postEducationStage,
  patchEducationStage,
  removeEducationStage,
} from "../../controllers/admin/educationStages.controller";
import { requireAdminAuth } from "../../middlewares/requireAdminAuth";

const slugField = z
  .string()
  .min(1)
  .regex(/^[a-z0-9-]+$/, "slug: only lowercase letters, numbers and hyphens");

const createEducationStageSchema = z.object({
  slug: slugField,
  labelUz: z.string().min(1),
  labelEn: z.string().min(1),
  labelRu: z.string().min(1),
  descriptionUz: z.string().min(1),
  descriptionEn: z.string().min(1),
  descriptionRu: z.string().min(1),
  year: z.string().nullable().optional(),
  ongoing: z.boolean().default(false),
  status: z.enum(["draft", "published"]).default("draft"),
  sortOrder: z.number().int().default(0),
});

export const patchEducationStageSchema = z.object({
  slug: slugField.optional(),
  labelUz: z.string().min(1).optional(),
  labelEn: z.string().min(1).optional(),
  labelRu: z.string().min(1).optional(),
  descriptionUz: z.string().min(1).optional(),
  descriptionEn: z.string().min(1).optional(),
  descriptionRu: z.string().min(1).optional(),
  year: z.string().nullable().optional(),
  ongoing: z.boolean().optional(),
  status: z.enum(["draft", "published"]).optional(),
  sortOrder: z.number().int().optional(),
});

export const adminEducationStagesRoutes = new Hono()
  .use("*", requireAdminAuth)
  .get("/", listAllEducationStages)
  .post("/", zValidator("json", createEducationStageSchema), postEducationStage)
  .patch("/:id", zValidator("json", patchEducationStageSchema), patchEducationStage)
  .delete("/:id", removeEducationStage);
