import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { sendCvFile, showCv } from "../controllers/cv.controller";

// The key from the link the owner emailed (utils/cvToken.ts).
const access = z.string().max(1000).optional();

export const cvRoutes = new Hono()
  .get("/", zValidator("query", z.object({ access })), showCv)
  .get("/file", zValidator("query", z.object({ access, download: z.literal("1").optional() })), sendCvFile);
