import { eq, asc } from "drizzle-orm";
import { getDb } from "../db/client";
import { publications } from "../db/schema";

export async function getPublishedPublications() {
  return getDb().select().from(publications).where(eq(publications.status, "published")).orderBy(asc(publications.sortOrder));
}

export async function getAllPublications() {
  return getDb().select().from(publications).orderBy(asc(publications.sortOrder));
}

export interface PublicationPatch {
  title?: string;
  authors?: string;
  venue?: string;
  year?: number;
  url?: string | null;
  citationCount?: number;
  status?: "draft" | "published";
  sortOrder?: number;
}

export async function updatePublication(id: number, patch: PublicationPatch) {
  const [updated] = await getDb().update(publications).set(patch).where(eq(publications.id, id)).returning();
  return updated ?? null;
}

export interface NewPublication {
  title: string;
  authors: string;
  venue: string;
  year: number;
  url?: string | null;
  citationCount?: number;
  status?: "draft" | "published";
  sortOrder?: number;
}

export async function createPublication(publication: NewPublication) {
  const [created] = await getDb().insert(publications).values(publication).returning();
  if (!created) {
    throw new Error("Failed to create publication");
  }
  return created;
}

export async function deletePublication(id: number) {
  const [deleted] = await getDb().delete(publications).where(eq(publications.id, id)).returning();
  return deleted ?? null;
}
