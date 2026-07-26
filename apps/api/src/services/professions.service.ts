import { eq, asc } from "drizzle-orm";
import type { Locale } from "@saidmurod/shared";
import { getDb } from "../db/client";
import { professions } from "../db/schema";

// Projects the locale-specific columns onto the public Profession shape
// (title/shortDescription/... without a locale suffix) so the frontend
// never needs to know about titleUz/titleEn/titleRu directly.
function localeColumns(locale: Locale) {
  const shared = {
    id: professions.id,
    slug: professions.slug,
    icon: professions.icon,
    ctaPath: professions.ctaPath,
    status: professions.status,
    sortOrder: professions.sortOrder,
  };
  switch (locale) {
    case "uz":
      return {
        ...shared,
        title: professions.titleUz,
        shortDescription: professions.shortDescriptionUz,
        detailIntro: professions.detailIntroUz,
        skillsLabel: professions.skillsLabelUz,
        skills: professions.skillsUz,
        note: professions.noteUz,
        ctaLabel: professions.ctaLabelUz,
      };
    case "ru":
      return {
        ...shared,
        title: professions.titleRu,
        shortDescription: professions.shortDescriptionRu,
        detailIntro: professions.detailIntroRu,
        skillsLabel: professions.skillsLabelRu,
        skills: professions.skillsRu,
        note: professions.noteRu,
        ctaLabel: professions.ctaLabelRu,
      };
    case "en":
    default:
      return {
        ...shared,
        title: professions.titleEn,
        shortDescription: professions.shortDescriptionEn,
        detailIntro: professions.detailIntroEn,
        skillsLabel: professions.skillsLabelEn,
        skills: professions.skillsEn,
        note: professions.noteEn,
        ctaLabel: professions.ctaLabelEn,
      };
  }
}

export async function getPublishedProfessions(locale: Locale) {
  return getDb()
    .select(localeColumns(locale))
    .from(professions)
    .where(eq(professions.status, "published"))
    .orderBy(asc(professions.sortOrder));
}

export async function getPublishedProfessionBySlug(slug: string, locale: Locale) {
  const [profession] = await getDb().select(localeColumns(locale)).from(professions).where(eq(professions.slug, slug)).limit(1);
  return profession && profession.status === "published" ? profession : null;
}

export async function getAllProfessions() {
  return getDb().select().from(professions).orderBy(asc(professions.sortOrder));
}

export interface ProfessionPatch {
  slug?: string;
  icon?: string;
  ctaPath?: string | null;
  status?: "draft" | "published";
  sortOrder?: number;
  titleUz?: string;
  titleEn?: string;
  titleRu?: string;
  shortDescriptionUz?: string;
  shortDescriptionEn?: string;
  shortDescriptionRu?: string;
  detailIntroUz?: string;
  detailIntroEn?: string;
  detailIntroRu?: string;
  skillsLabelUz?: string | null;
  skillsLabelEn?: string | null;
  skillsLabelRu?: string | null;
  skillsUz?: string[];
  skillsEn?: string[];
  skillsRu?: string[];
  noteUz?: string | null;
  noteEn?: string | null;
  noteRu?: string | null;
  ctaLabelUz?: string | null;
  ctaLabelEn?: string | null;
  ctaLabelRu?: string | null;
}

export async function updateProfession(id: number, patch: ProfessionPatch) {
  const [updated] = await getDb()
    .update(professions)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(professions.id, id))
    .returning();
  return updated ?? null;
}

export type NewProfession = ProfessionPatch & {
  slug: string;
  titleUz: string;
  titleEn: string;
  titleRu: string;
  shortDescriptionUz: string;
  shortDescriptionEn: string;
  shortDescriptionRu: string;
  detailIntroUz: string;
  detailIntroEn: string;
  detailIntroRu: string;
};

export async function createProfession(profession: NewProfession) {
  const [created] = await getDb().insert(professions).values(profession).returning();
  if (!created) {
    throw new Error("Failed to create profession");
  }
  return created;
}

export async function deleteProfession(id: number) {
  const [deleted] = await getDb().delete(professions).where(eq(professions.id, id)).returning();
  return deleted ?? null;
}
