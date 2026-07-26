import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { getAdminResearchProfile, patchResearchProfile } from "../../controllers/admin/researchProfile.controller";
import { requireAdminAuth } from "../../middlewares/requireAdminAuth";

const patchSchema = z.object({
  introUz: z.string().min(1).optional(),
  introEn: z.string().min(1).optional(),
  introRu: z.string().min(1).optional(),
  affiliationUz: z.string().min(1).optional(),
  affiliationEn: z.string().min(1).optional(),
  affiliationRu: z.string().min(1).optional(),
  interestsUz: z.array(z.string()).optional(),
  interestsEn: z.array(z.string()).optional(),
  interestsRu: z.array(z.string()).optional(),
  citations: z.number().int().min(0).optional(),
  hIndex: z.number().int().min(0).optional(),
});

export const adminResearchProfileRoutes = new Hono()
  .use("*", requireAdminAuth)
  .get("/", getAdminResearchProfile)
  .patch("/", zValidator("json", patchSchema), patchResearchProfile);
