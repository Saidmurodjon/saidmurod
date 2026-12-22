import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { getAdminResearchProfile, patchResearchProfile } from "../../controllers/admin/researchProfile.controller";
import { requireAdminAuth } from "../../middlewares/requireAdminAuth";

export const patchResearchProfileSchema = z.object({
  introUz: z.string().min(1).optional(),
  introEn: z.string().min(1).optional(),
  introRu: z.string().min(1).optional(),
});

export const adminResearchProfileRoutes = new Hono()
  .use("*", requireAdminAuth)
  .get("/", getAdminResearchProfile)
  .patch("/", zValidator("json", patchResearchProfileSchema), patchResearchProfile);
