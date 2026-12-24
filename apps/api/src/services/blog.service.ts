// Blog posts stored in this site's own D1 database. Public functions only ever
// return `status = 'published'` rows; the admin ones see everything.
import { and, count, desc, eq, ne, sql } from "drizzle-orm";
import { getDb } from "../db/client";
import { blogPosts } from "../db/schema";
import { buildSlug, toExcerpt } from "../utils/blogText";

// List rows leave `content` out — a post can be 20 KB of HTML that lists never show.
const summaryColumns = {
  id: blogPosts.id,
  slug: blogPosts.slug,
  title: blogPosts.title,
  excerpt: blogPosts.excerpt,
  coverImage: blogPosts.coverImage,
  category: blogPosts.category,
  views: blogPosts.views,
  publishedAt: blogPosts.publishedAt,
  updatedAt: blogPosts.updatedAt,
};

export interface BlogListOptions {
  limit: number;
  offset: number;
  category?: string;
  q?: string;
  sort: "newest" | "popular";
}

// instr() instead of LIKE so `%` and `_` typed into the search box are matched
// literally instead of acting as wildcards.
export async function getPublishedBlogPosts({ limit, offset, category, q, sort }: BlogListOptions) {
  const where = and(
    eq(blogPosts.status, "published"),
    category ? eq(blogPosts.category, category) : undefined,
    q
      ? sql`(instr(lower(${blogPosts.title}), lower(${q})) > 0 or instr(lower(${blogPosts.content}), lower(${q})) > 0)`
      : undefined,
  );
  const newestFirst = [desc(blogPosts.publishedAt), desc(blogPosts.id)];
  const [posts, [totals]] = await Promise.all([
    getDb()
      .select(summaryColumns)
      .from(blogPosts)
      .where(where)
      .orderBy(...(sort === "popular" ? [desc(blogPosts.views), ...newestFirst] : newestFirst))
      .limit(limit)
      .offset(offset),
    getDb().select({ total: count() }).from(blogPosts).where(where),
  ]);
  return { posts, total: totals?.total ?? 0 };
}

export async function getPublishedBlogPost(slug: string) {
  const [post] = await getDb()
    .select()
    .from(blogPosts)
    .where(and(eq(blogPosts.slug, slug), eq(blogPosts.status, "published")));
  return post ?? null;
}

// Incremented in SQL, not read-then-write, so concurrent readers aren't lost.
// Leaves `updatedAt` alone: a view is not an edit, and the sitemap relies on it.
export async function addBlogPostView(slug: string) {
  const [post] = await getDb()
    .update(blogPosts)
    .set({ views: sql`${blogPosts.views} + 1` })
    .where(and(eq(blogPosts.slug, slug), eq(blogPosts.status, "published")))
    .returning({ views: blogPosts.views });
  return post ?? null;
}

export async function getAllBlogPosts() {
  return getDb()
    .select({ ...summaryColumns, status: blogPosts.status, createdAt: blogPosts.createdAt })
    .from(blogPosts)
    .orderBy(desc(blogPosts.createdAt), desc(blogPosts.id));
}

export async function getBlogPostById(id: number) {
  const [post] = await getDb().select().from(blogPosts).where(eq(blogPosts.id, id));
  return post ?? null;
}

// Appends -2, -3… when another post already owns the slug. `exceptId` is the
// post being edited, whose own slug doesn't count as taken.
async function findFreeSlug(title: string, exceptId = 0) {
  const base = buildSlug(title);
  for (let suffix = 1; ; suffix += 1) {
    const candidate = suffix === 1 ? base : `${base}-${suffix}`;
    const [taken] = await getDb()
      .select({ id: blogPosts.id })
      .from(blogPosts)
      .where(and(eq(blogPosts.slug, candidate), ne(blogPosts.id, exceptId)));
    if (!taken) return candidate;
  }
}

export interface NewBlogPost {
  title: string;
  content: string;
  /** Empty or missing: cut from the start of the text. */
  excerpt?: string;
  coverImage?: string | null;
  category?: string | null;
  status?: "draft" | "published";
}

export async function createBlogPost(post: NewBlogPost) {
  const [created] = await getDb()
    .insert(blogPosts)
    .values({
      ...post,
      slug: await findFreeSlug(post.title),
      excerpt: post.excerpt || toExcerpt(post.content),
      publishedAt: post.status === "published" ? new Date() : null,
    })
    .returning();
  return created;
}

export type BlogPostPatch = Partial<NewBlogPost>;

// A description somebody wrote must survive edits to the text; one that was cut
// from the text follows it. Undefined leaves the column alone.
function nextExcerpt(existing: { content: string; excerpt: string }, patch: BlogPostPatch): string | undefined {
  if (patch.excerpt) return patch.excerpt;
  const wasAutomatic = existing.excerpt === toExcerpt(existing.content);
  if (patch.excerpt === "" || (patch.content !== undefined && wasAutomatic)) return toExcerpt(patch.content ?? existing.content);
  return undefined;
}

// The slug follows the title only until the first publish; after that it is
// frozen, because there are no redirects and shared links must keep working.
export async function updateBlogPost(id: number, patch: BlogPostPatch) {
  const existing = await getBlogPostById(id);
  if (!existing) return null;

  const isFirstPublish = patch.status === "published" && !existing.publishedAt;
  const isRetitledDraft = patch.title !== undefined && patch.title !== existing.title && !existing.publishedAt;
  const [updated] = await getDb()
    .update(blogPosts)
    .set({
      ...patch,
      excerpt: nextExcerpt(existing, patch),
      ...(isRetitledDraft ? { slug: await findFreeSlug(patch.title!, id) } : {}),
      ...(isFirstPublish ? { publishedAt: new Date() } : {}),
      updatedAt: new Date(),
    })
    .where(eq(blogPosts.id, id))
    .returning();
  return updated ?? null;
}

// Deliberately leaves the post's images in R2: the bucket is shared with the
// old blog, and an orphaned file is harmless while a missing one is not.
export async function deleteBlogPost(id: number) {
  const [deleted] = await getDb().delete(blogPosts).where(eq(blogPosts.id, id)).returning();
  return deleted ?? null;
}
