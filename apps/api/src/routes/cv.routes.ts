import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { openCv, sendCvFile, showCv } from "../controllers/cv.controller";
import { requireJson } from "../middlewares/jsonBody";
import { rateLimit } from "../middlewares/rateLimit";

// The key from the link the owner emailed (services/cvLink.service.ts).
const access = z.string().max(128);

export const cvRoutes = new Hono()
  .get("/", showCv)
  .post("/open", requireJson, zValidator("json", z.object({ access })), rateLimit({ name: "cvopen", max: 60, windowMinutes: 60 }), openCv)
  .get("/file", zValidator("query", z.object({ access: access.default(""), download: z.literal("1").optional() })), sendCvFile);
