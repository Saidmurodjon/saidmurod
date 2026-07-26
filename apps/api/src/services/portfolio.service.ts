import { eq, asc } from "drizzle-orm";
import { getDb } from "../db/client";
import { portfolioItems, professions } from "../db/schema";

// A published item stays hidden only if every one of its categories maps to
// an unpublished profession — e.g. an item tagged only ["data-science"]
// disappears when "Data science" is unpublished, but an item tagged
// ["developer", "energy-audit"] (like YRES) stays visible as long as at
// least one of those professions is still published. Categories that don't
// match any profession (e.g. "other") never count against visibility.
// Done in application code rather than a SQL join because portfolio_items
// now has multiple categories per row (array), and this table is small
// enough (a personal portfolio) that a join+unnest isn't worth the complexity.
export async function getPublishedPortfolioItems() {
  const [items, profs] = await Promise.all([
    getDb().select().from(portfolioItems).where(eq(portfolioItems.status, "published")).orderBy(asc(portfolioItems.sortOrder)),
    getDb().select({ slug: professions.slug, status: professions.status }).from(professions),
  ]);
  const statusBySlug = new Map(profs.map((p) => [p.slug, p.status]));
  return items.filter((item) => item.categories.some((category) => statusBySlug.get(category) !== "draft"));
}

export async function getAllPortfolioItems() {
  return getDb().select().from(portfolioItems).orderBy(asc(portfolioItems.sortOrder));
}

export interface PortfolioItemPatch {
  title?: string;
  description?: string;
  categories?: string[];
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
  categories: string[];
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
