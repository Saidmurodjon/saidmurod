// POST /api/mistakes: a visitor points out a mistake on a page, without an account.
import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { MISTAKE_LIMITS } from "@saidmurod/shared";
import { submitMistakeReport } from "../controllers/mistakes.controller";
import { rateLimit } from "../middlewares/rateLimit";

export const mistakeSchema = z
  .object({
    // The admin panel turns this into a link, so "//other.site" must not pass.
    pagePath: z.string().max(MISTAKE_LIMITS.pagePath).regex(/^\/(?![/\\])[^?#\s]*$/),
    quote: z.string().trim().max(MISTAKE_LIMITS.quote).optional(),
    context: z.string().trim().max(MISTAKE_LIMITS.context).optional(),
    comment: z.string().trim().max(MISTAKE_LIMITS.comment).optional(),
  })
  .refine((report) => report.quote || report.comment, { message: "quote or comment is required" });

// A careful reader may report several typos in a row, hence more than the contact form allows.
export const mistakesRoutes = new Hono().post(
  "/",
  zValidator("json", mistakeSchema),
  rateLimit({ name: "mistake", windowMinutes: 60, max: 15 }),
  submitMistakeReport,
);
