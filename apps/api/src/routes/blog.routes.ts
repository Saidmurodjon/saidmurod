import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { getBlogPost, listBlogPosts, postBlogPostView } from "../controllers/blog.controller";

// `limit` is capped so one request can't pull the whole table; the sitemap
// needs every post in one go, which is why the cap isn't lower.
const listSchema = z.object({
  limit: z.coerce.number().int().min(1).max(500).default(12),
  offset: z.coerce.number().int().min(0).default(0),
  category: z.string().trim().min(1).max(60).optional(),
  q: z.string().trim().min(1).max(100).optional(),
  sort: z.enum(["newest", "popular"]).default("newest"),
});

export const blogRoutes = new Hono()
  .get("/", zValidator("query", listSchema), listBlogPosts)
  .get("/:slug", getBlogPost)
  .post("/:slug/view", postBlogPostView);
