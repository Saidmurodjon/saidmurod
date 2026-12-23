import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { putCv, removeCv, viewCv } from "../../controllers/admin/cv.controller";
import { requireAdminAuth } from "../../middlewares/requireAdminAuth";

const MAX_CV_BYTES = 10 * 1024 * 1024;

const cvSchema = z.object({
  file: z.instanceof(File).refine((file) => file.size <= MAX_CV_BYTES, "file: must be 10 MB or smaller"),
});

// PUT, not POST: there is one CV and an upload replaces it.
export const adminCvRoutes = new Hono()
  .use("*", requireAdminAuth)
  .get("/file", viewCv)
  .put("/", zValidator("form", cvSchema), putCv)
  .delete("/", removeCv);
