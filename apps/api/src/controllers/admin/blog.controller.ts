// Admin CRUD for blog posts plus image upload for the editor.
import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import {
  createBlogPost,
  deleteBlogPost,
  getAllBlogPosts,
  getBlogPostById,
  updateBlogPost,
  type BlogPostPatch,
  type NewBlogPost,
} from "../../services/blog.service";
import { uploadBlogImage } from "../../services/blogImage.service";

function readId(c: Context) {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) {
    throw new HTTPException(400, { message: "Invalid id" });
  }
  return id;
}

function orNotFound<T>(post: T | null): T {
  if (!post) {
    throw new HTTPException(404, { message: "Blog post not found" });
  }
  return post;
}

export async function listAllBlogPosts(c: Context) {
  return c.json({ data: await getAllBlogPosts() });
}

export async function getAnyBlogPost(c: Context) {
  return c.json({ data: orNotFound(await getBlogPostById(readId(c))) });
}

export async function postBlogPost(c: Context) {
  const body = c.req.valid("json" as never) as NewBlogPost;
  return c.json({ data: await createBlogPost(body) }, 201);
}

export async function patchBlogPost(c: Context) {
  const body = c.req.valid("json" as never) as BlogPostPatch;
  return c.json({ data: orNotFound(await updateBlogPost(readId(c), body)) });
}

export async function removeBlogPost(c: Context) {
  return c.json({ data: orNotFound(await deleteBlogPost(readId(c))) });
}

export async function postBlogImage(c: Context) {
  const { file } = c.req.valid("form" as never) as { file: File };
  return c.json({ data: await uploadBlogImage(file) }, 201);
}
