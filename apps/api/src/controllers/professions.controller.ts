import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import { getPublishedProfessions, getPublishedProfessionBySlug } from "../services/professions.service";

export async function listProfessions(c: Context) {
  const items = await getPublishedProfessions();
  return c.json({ data: items });
}

export async function getProfessionBySlug(c: Context) {
  const slug = c.req.param("slug");
  if (!slug) {
    throw new HTTPException(400, { message: "Missing slug" });
  }
  const profession = await getPublishedProfessionBySlug(slug);
  if (!profession) {
    throw new HTTPException(404, { message: "Profession not found" });
  }
  return c.json({ data: profession });
}
