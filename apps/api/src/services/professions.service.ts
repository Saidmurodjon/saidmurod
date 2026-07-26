import { eq, asc } from "drizzle-orm";
import { getDb } from "../db/client";
import { professions } from "../db/schema";

export async function getPublishedProfessions() {
  return getDb().select().from(professions).where(eq(professions.status, "published")).orderBy(asc(professions.sortOrder));
}

export async function getPublishedProfessionBySlug(slug: string) {
  const [profession] = await getDb()
    .select()
    .from(professions)
    .where(eq(professions.slug, slug))
    .limit(1);
  return profession && profession.status === "published" ? profession : null;
}

export async function getAllProfessions() {
  return getDb().select().from(professions).orderBy(asc(professions.sortOrder));
}

export interface ProfessionPatch {
  title?: string;
  shortDescription?: string;
  icon?: string;
  detailIntro?: string;
  skillsLabel?: string | null;
  skills?: string[];
  note?: string | null;
  ctaLabel?: string | null;
  ctaPath?: string | null;
  status?: "draft" | "published";
  sortOrder?: number;
}

export async function updateProfession(id: number, patch: ProfessionPatch) {
  const [updated] = await getDb()
    .update(professions)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(professions.id, id))
    .returning();
  return updated ?? null;
}

export interface NewProfession {
  slug: string;
  title: string;
  shortDescription: string;
  icon: string;
  detailIntro: string;
  skillsLabel?: string | null;
  skills?: string[];
  note?: string | null;
  ctaLabel?: string | null;
  ctaPath?: string | null;
  status?: "draft" | "published";
  sortOrder?: number;
}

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
