import type { Context } from "hono";
import type { Locale } from "@saidmurod/shared";
import { getPublishedEducationStages } from "../services/educationStages.service";

const LOCALES: Locale[] = ["uz", "en", "ru"];

export async function listEducationStages(c: Context) {
  const raw = c.req.query("locale");
  const locale: Locale = LOCALES.includes(raw as Locale) ? (raw as Locale) : "en";
  const items = await getPublishedEducationStages(locale);
  return c.json({ data: items });
}
