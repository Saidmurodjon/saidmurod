import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { listAllPortfolioItems, postPortfolioItem, patchPortfolioItem, removePortfolioItem } from "../../controllers/admin/portfolio.controller";
import { requireAdminAuth } from "../../middlewares/requireAdminAuth";

const categorySlug = z
  .string()
  .min(1)
  .regex(/^[a-z0-9-]+$/, "categories: only lowercase letters, numbers and hyphens");
const categories = z.array(categorySlug).min(1, "categories: at least one is required");

export const createPortfolioItemSchema = z.object({
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "slug: only lowercase letters, numbers and hyphens"),
  title: z.string().min(1),
  description: z.string().min(1),
  categories,
  techStack: z.array(z.string()).default([]),
  demoUrl: z.string().url().nullable().optional(),
  githubUrl: z.string().url().nullable().optional(),
  imageUrl: z.string().url().nullable().optional(),
  status: z.enum(["draft", "published"]).default("draft"),
  isFeatured: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
});

export const patchPortfolioItemSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  categories: categories.optional(),
  status: z.enum(["draft", "published"]).optional(),
  isFeatured: z.boolean().optional(),
  techStack: z.array(z.string()).optional(),
  demoUrl: z.string().url().nullable().optional(),
  githubUrl: z.string().url().nullable().optional(),
  imageUrl: z.string().url().nullable().optional(),
  sortOrder: z.number().int().optional(),
});

export const adminPortfolioRoutes = new Hono()
  .use("*", requireAdminAuth)
  .get("/", listAllPortfolioItems)
  .post("/", zValidator("json", createPortfolioItemSchema), postPortfolioItem)
  .patch("/:id", zValidator("json", patchPortfolioItemSchema), patchPortfolioItem)
  .delete("/:id", removePortfolioItem);
