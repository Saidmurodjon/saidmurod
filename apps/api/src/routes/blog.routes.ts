import { Hono } from "hono";
import { listBlogPosts } from "../controllers/blog.controller";

export const blogRoutes = new Hono().get("/", listBlogPosts);
