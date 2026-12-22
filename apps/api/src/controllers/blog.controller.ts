// Public blog endpoints: list, single post, view counter.
import type { Context } from "hono";
import { getCookie } from "hono/cookie";
import { HTTPException } from "hono/http-exception";
import { ADMIN_COOKIE_NAME } from "../middlewares/requireAdminAuth";
import {
  addBlogPostView,
  getPublishedBlogPost,
  getPublishedBlogPosts,
  type BlogListOptions,
} from "../services/blog.service";
import { verifyAdminToken } from "../utils/jwt";

export async function listBlogPosts(c: Context) {
  const options = c.req.valid("query" as never) as BlogListOptions;
  return c.json({ data: await getPublishedBlogPosts(options) });
}

export async function getBlogPost(c: Context) {
  const post = await getPublishedBlogPost(c.req.param("slug") ?? "");
  if (!post) {
    throw new HTTPException(404, { message: "Blog post not found" });
  }
  return c.json({ data: post });
}

async function isAdminRequest(c: Context) {
  const token = getCookie(c, ADMIN_COOKIE_NAME);
  if (!token) return false;
  return verifyAdminToken(token).then(
    () => true,
    () => false,
  );
}

// The author re-reading their own post must not inflate the counter. "Once per
// browser" is enforced by the web app; this number is a rough gauge, not billing.
export async function postBlogPostView(c: Context) {
  if (await isAdminRequest(c)) {
    return c.json({ data: { counted: false } });
  }
  const post = await addBlogPostView(c.req.param("slug") ?? "");
  if (!post) {
    throw new HTTPException(404, { message: "Blog post not found" });
  }
  return c.json({ data: { counted: true } });
}
