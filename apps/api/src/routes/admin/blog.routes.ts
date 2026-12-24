import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import {
  getAnyBlogPost,
  listAllBlogPosts,
  patchBlogPost,
  postBlogImage,
  postBlogPost,
  removeBlogPost,
} from "../../controllers/admin/blog.controller";
import { requireAdminAuth } from "../../middlewares/requireAdminAuth";
import { BLOG_IMAGE_EXTENSIONS, MAX_IMAGE_BYTES } from "../../services/blogImage.service";
import { httpUrl } from "../../utils/httpUrl";

export const createBlogPostSchema = z.object({
  title: z.string().trim().min(1).max(200),
  content: z.string().min(1),
  excerpt: z
    .string()
    .trim()
    .max(200)
    .optional()
    .describe("Description for search results and link previews, best under 155 characters. Empty: taken from the start of the text."),
  coverImage: httpUrl.nullable().optional(),
  category: z.string().trim().min(1).max(60).nullable().optional(),
  status: z.enum(["draft", "published"]).default("draft"),
});

// Not createBlogPostSchema.partial(): that keeps the "draft" default, so editing just
// the title of a published post would silently unpublish it.
export const patchBlogPostSchema = createBlogPostSchema.extend({ status: z.enum(["draft", "published"]) }).partial();

const imageSchema = z.object({
  file: z
    .instanceof(File)
    .refine((file) => file.type in BLOG_IMAGE_EXTENSIONS, "file: only JPEG, PNG, WebP or GIF")
    .refine((file) => file.size <= MAX_IMAGE_BYTES, "file: must be 8 MB or smaller"),
});

export const adminBlogRoutes = new Hono()
  .use("*", requireAdminAuth)
  .get("/", listAllBlogPosts)
  .post("/images", zValidator("form", imageSchema), postBlogImage)
  .get("/:id", getAnyBlogPost)
  .post("/", zValidator("json", createBlogPostSchema), postBlogPost)
  .patch("/:id", zValidator("json", patchBlogPostSchema), patchBlogPost)
  .delete("/:id", removeBlogPost);
