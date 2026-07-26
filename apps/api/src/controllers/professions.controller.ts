import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import type { Locale } from "@saidmurod/shared";
import { getPublishedProfessions, getPublishedProfessionBySlug } from "../services/professions.service";

const LOCALES: Locale[] = ["uz", "en", "ru"];

function readLocale(c: Context): Locale {
  const raw = c.req.query("locale");
  return LOCALES.includes(raw as Locale) ? (raw as Locale) : "en";
}

export async function listProfessions(c: Context) {
  const items = await getPublishedProfessions(readLocale(c));
  return c.json({ data: items });
}

export async function getProfessionBySlug(c: Context) {
  const slug = c.req.param("slug");
  if (!slug) {
    throw new HTTPException(400, { message: "Missing slug" });
  }
  const profession = await getPublishedProfessionBySlug(slug, readLocale(c));
  if (!profession) {
    throw new HTTPException(404, { message: "Profession not found" });
  }
  return c.json({ data: profession });
}
