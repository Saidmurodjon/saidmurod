import { eq } from "drizzle-orm";
import type { Locale } from "@saidmurod/shared";
import { getDb } from "../db/client";
import { researchProfile } from "../db/schema";

// Singleton row (there is only ever one) — projects the locale-specific
// intro column onto the public shape, same idea as professions.service.ts's
// localeColumns, just without slug/icon/status/sortOrder since this isn't a list.
function localeColumns(locale: Locale) {
  const shared = { id: researchProfile.id };
  switch (locale) {
    case "uz":
      return { ...shared, intro: researchProfile.introUz };
    case "ru":
      return { ...shared, intro: researchProfile.introRu };
    case "en":
    default:
      return { ...shared, intro: researchProfile.introEn };
  }
}

export async function getResearchProfile(locale: Locale) {
  const [profile] = await getDb().select(localeColumns(locale)).from(researchProfile).limit(1);
  return profile ?? null;
}

export async function getResearchProfileAdmin() {
  const [profile] = await getDb().select().from(researchProfile).limit(1);
  return profile ?? null;
}

export interface ResearchProfilePatch {
  introUz?: string;
  introEn?: string;
  introRu?: string;
}

export async function updateResearchProfile(patch: ResearchProfilePatch) {
  const existing = await getResearchProfileAdmin();
  if (!existing) {
    throw new Error("research_profile has no row to update — seed it first");
  }
  const [updated] = await getDb()
    .update(researchProfile)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(researchProfile.id, existing.id))
    .returning();
  return updated;
}
