import { eq, asc } from "drizzle-orm";
import { getDb } from "../db/client";
import { portfolioItems } from "../db/schema";

export async function getPublishedPortfolioItems() {
  return getDb()
    .select()
    .from(portfolioItems)
    .where(eq(portfolioItems.status, "published"))
    .orderBy(asc(portfolioItems.sortOrder));
}

export async function getAllPortfolioItems() {
  return getDb().select().from(portfolioItems).orderBy(asc(portfolioItems.sortOrder));
}

export interface PortfolioItemPatch {
  title?: string;
  description?: string;
  category?: "developer" | "energy-audit" | "researcher" | "data-science" | "other";
  status?: "draft" | "published";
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
  category: "developer" | "energy-audit" | "researcher" | "data-science" | "other";
  techStack: string[];
  demoUrl?: string | null;
  githubUrl?: string | null;
  imageUrl?: string | null;
  status?: "draft" | "published";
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
