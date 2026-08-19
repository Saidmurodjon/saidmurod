import type { Context } from "hono";
import { getBlogPosts } from "../services/blog.service";

const DEFAULT_LIMIT = 5;
const MAX_LIMIT = 12;

// `?limit=` ixtiyoriy va tashqaridan keladi, shuning uchun har doim songa
// o'girilib chegaralanadi - aks holda `limit=99999` blog API'siga keraksiz
// katta so'rov yuborishga sabab bo'lardi.
function readLimit(c: Context) {
  const raw = Number(c.req.query("limit"));
  if (!Number.isInteger(raw) || raw < 1) {
    return DEFAULT_LIMIT;
  }
  return Math.min(raw, MAX_LIMIT);
}

export async function listBlogPosts(c: Context) {
  const posts = await getBlogPosts(readLimit(c));
  return c.json({ data: posts });
}
