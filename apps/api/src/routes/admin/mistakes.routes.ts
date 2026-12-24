// /api/admin/mistakes: the list of reported mistakes and their fixed/not fixed state.
import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { listMistakeReports, updateMistakeReport } from "../../controllers/admin/mistakes.controller";
import { requireAdminAuth } from "../../middlewares/requireAdminAuth";

const idSchema = z.object({ id: z.coerce.number().int().positive() });
const resolvedSchema = z.object({ resolved: z.boolean() });

export const adminMistakesRoutes = new Hono()
  .use("*", requireAdminAuth)
  .get("/", listMistakeReports)
  .patch("/:id", zValidator("param", idSchema), zValidator("json", resolvedSchema), updateMistakeReport);
