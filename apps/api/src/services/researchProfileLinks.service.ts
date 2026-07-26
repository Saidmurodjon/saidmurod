import { eq, asc } from "drizzle-orm";
import { getDb } from "../db/client";
import { researchProfileLinks } from "../db/schema";

export async function getPublishedProfileLinks() {
  return getDb()
    .select()
    .from(researchProfileLinks)
    .where(eq(researchProfileLinks.status, "published"))
    .orderBy(asc(researchProfileLinks.sortOrder));
}

export async function getAllProfileLinks() {
  return getDb().select().from(researchProfileLinks).orderBy(asc(researchProfileLinks.sortOrder));
}

export interface ProfileLinkPatch {
  label?: string;
  href?: string;
  mono?: string;
  tone?: "accent" | "pulse";
  sub?: string | null;
  status?: "draft" | "published";
  sortOrder?: number;
}

export async function updateProfileLink(id: number, patch: ProfileLinkPatch) {
  const [updated] = await getDb().update(researchProfileLinks).set(patch).where(eq(researchProfileLinks.id, id)).returning();
  return updated ?? null;
}

export interface NewProfileLink {
  label: string;
  href: string;
  mono: string;
  tone?: "accent" | "pulse";
  sub?: string | null;
  status?: "draft" | "published";
  sortOrder?: number;
}

export async function createProfileLink(link: NewProfileLink) {
  const [created] = await getDb().insert(researchProfileLinks).values(link).returning();
  if (!created) {
    throw new Error("Failed to create profile link");
  }
  return created;
}

export async function deleteProfileLink(id: number) {
  const [deleted] = await getDb().delete(researchProfileLinks).where(eq(researchProfileLinks.id, id)).returning();
  return deleted ?? null;
}
