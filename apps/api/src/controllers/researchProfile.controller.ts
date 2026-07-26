import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import type { Locale } from "@saidmurod/shared";
import { getResearchProfile } from "../services/researchProfile.service";

const LOCALES: Locale[] = ["uz", "en", "ru"];

export async function getPublicResearchProfile(c: Context) {
  const raw = c.req.query("locale");
  const locale: Locale = LOCALES.includes(raw as Locale) ? (raw as Locale) : "en";
  const profile = await getResearchProfile(locale);
  if (!profile) {
    throw new HTTPException(404, { message: "Research profile not set up yet" });
  }
  return c.json({ data: profile });
}
