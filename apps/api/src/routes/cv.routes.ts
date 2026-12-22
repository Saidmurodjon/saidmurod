import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { sendCvFile, showCv } from "../controllers/cv.controller";

export const cvRoutes = new Hono()
  .get("/", showCv)
  .get("/file", zValidator("query", z.object({ download: z.literal("1").optional() })), sendCvFile);
