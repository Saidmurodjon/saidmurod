import { eq, asc } from "drizzle-orm";
import type { Locale } from "@saidmurod/shared";
import { getDb } from "../db/client";
import { educationStages } from "../db/schema";

// Same locale-projection pattern as professions.service.ts's localeColumns.
function localeColumns(locale: Locale) {
  const shared = {
    id: educationStages.id,
    slug: educationStages.slug,
    year: educationStages.year,
    ongoing: educationStages.ongoing,
    status: educationStages.status,
    sortOrder: educationStages.sortOrder,
  };
  switch (locale) {
    case "uz":
      return { ...shared, label: educationStages.labelUz, description: educationStages.descriptionUz };
    case "ru":
      return { ...shared, label: educationStages.labelRu, description: educationStages.descriptionRu };
    case "en":
    default:
      return { ...shared, label: educationStages.labelEn, description: educationStages.descriptionEn };
  }
}

export async function getPublishedEducationStages(locale: Locale) {
  return getDb()
    .select(localeColumns(locale))
    .from(educationStages)
    .where(eq(educationStages.status, "published"))
    .orderBy(asc(educationStages.sortOrder));
}

export async function getAllEducationStages() {
  return getDb().select().from(educationStages).orderBy(asc(educationStages.sortOrder));
}

export interface EducationStagePatch {
  slug?: string;
  labelUz?: string;
  labelEn?: string;
  labelRu?: string;
  descriptionUz?: string;
  descriptionEn?: string;
  descriptionRu?: string;
  year?: string | null;
  ongoing?: boolean;
  status?: "draft" | "published";
  sortOrder?: number;
}

export async function updateEducationStage(id: number, patch: EducationStagePatch) {
  const [updated] = await getDb().update(educationStages).set(patch).where(eq(educationStages.id, id)).returning();
  return updated ?? null;
}

export type NewEducationStage = EducationStagePatch & {
  slug: string;
  labelUz: string;
  labelEn: string;
  labelRu: string;
  descriptionUz: string;
  descriptionEn: string;
  descriptionRu: string;
};

export async function createEducationStage(stage: NewEducationStage) {
  const [created] = await getDb().insert(educationStages).values(stage).returning();
  if (!created) {
    throw new Error("Failed to create education stage");
  }
  return created;
}

export async function deleteEducationStage(id: number) {
  const [deleted] = await getDb().delete(educationStages).where(eq(educationStages.id, id)).returning();
  return deleted ?? null;
}
