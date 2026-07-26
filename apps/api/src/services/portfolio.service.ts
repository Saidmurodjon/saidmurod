import { eq, asc, and, or, isNull } from "drizzle-orm";
import { getDb } from "../db/client";
import { portfolioItems, professions } from "../db/schema";

// A published item stays hidden if the profession it belongs to (matched by
// category === professions.slug) is unpublished — e.g. unpublishing "Data
// science" also hides "Restaurant business analysis". Items whose category
// doesn't match any profession (e.g. "other") are unaffected.
export async function getPublishedPortfolioItems() {
  const rows = await getDb()
    .select({ item: portfolioItems })
    .from(portfolioItems)
    .leftJoin(professions, eq(portfolioItems.category, professions.slug))
    .where(and(eq(portfolioItems.status, "published"), or(isNull(professions.slug), eq(professions.status, "published"))))
    .orderBy(asc(portfolioItems.sortOrder));
  return rows.map((row) => row.item);
}

export async function getAllPortfolioItems() {
  return getDb().select().from(portfolioItems).orderBy(asc(portfolioItems.sortOrder));
}

export interface PortfolioItemPatch {
  title?: string;
  description?: string;
  category?: string;
  status?: "draft" | "published";
  isFeatured?: boolean;
  techStack?: string[];
  demoUrl?: string | null;
  githubUrl?: string | null;
  imageUrl?: string | null;
  sortOrder?: number;
}

export async function updatePortfolioItem(id: number, patch: PortfolioItemPatch) {
  const [updated] = await getDb()
    .update(portfolioItems)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(portfolioItems.id, id))
    .returning();
  return updated ?? null;
}

export interface NewPortfolioItem {
  slug: string;
  title: string;
  description: string;
  category: string;
  techStack: string[];
  demoUrl?: string | null;
  githubUrl?: string | null;
  imageUrl?: string | null;
  status?: "draft" | "published";
  isFeatured?: boolean;
  sortOrder?: number;
}

export async function createPortfolioItem(item: NewPortfolioItem) {
  const [created] = await getDb().insert(portfolioItems).values(item).returning();
  return created;
}

export async function deletePortfolioItem(id: number) {
  const [deleted] = await getDb().delete(portfolioItems).where(eq(portfolioItems.id, id)).returning();
  return deleted ?? null;
}
