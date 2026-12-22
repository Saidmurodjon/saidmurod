import { asc, desc, eq } from "drizzle-orm";
import { getDb } from "../db/client";
import { publications } from "../db/schema";

// Papers from the ORCID sync have no manual position, so the year decides first.
const NEWEST_FIRST = [desc(publications.year), asc(publications.sortOrder), desc(publications.id)];

export async function getPublishedPublications() {
  return getDb().select().from(publications).where(eq(publications.status, "published")).orderBy(...NEWEST_FIRST);
}

export async function getAllPublications() {
  return getDb().select().from(publications).orderBy(...NEWEST_FIRST);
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
