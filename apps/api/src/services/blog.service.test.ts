import { beforeEach, describe, expect, mock, test } from "bun:test";
import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import * as schema from "../db/schema";

// Runs the real migrations on an in-memory SQLite, so the queries themselves
// (published filter, search, slug uniqueness) are tested without touching D1.
function makeDb() {
  const db = drizzle(new Database(":memory:"), { schema });
  migrate(db, { migrationsFolder: `${import.meta.dir}/../../drizzle` });
  return db;
}

let db = makeDb();
mock.module("../db/client", () => ({ getDb: () => db }));

const { addBlogPostView, createBlogPost, getPublishedBlogPost, getPublishedBlogPosts, updateBlogPost } = await import(
  "./blog.service"
);

const listAll = { limit: 10, offset: 0, sort: "newest" as const };

describe("blog.service", () => {
  beforeEach(() => {
    db = makeDb();
  });

  test("drafts never reach the public list, single post or view counter", async () => {
    const draft = await createBlogPost({ title: "Qoralama", content: "<p>x</p>" });
    await createBlogPost({ title: "Çiqqan", content: "<p>Matn</p>", status: "published" });

    const { posts, total } = await getPublishedBlogPosts(listAll);
    expect(posts.map((p) => p.title)).toEqual(["Çiqqan"]);
    expect(total).toBe(1);
    expect(posts[0]).not.toHaveProperty("content");
    expect(await getPublishedBlogPost(draft!.slug)).toBeNull();
    expect(await addBlogPostView(draft!.slug)).toBeNull();
  });

  test("slug drops apostrophes and gets a suffix when taken", async () => {
    const first = await createBlogPost({ title: "Qo'ldan ketadi?", content: "a" });
    const second = await createBlogPost({ title: "Qoʻldan ketadi", content: "b" });
    expect(first!.slug).toBe("qoldan-ketadi");
    expect(second!.slug).toBe("qoldan-ketadi-2");
  });

  test("slug follows a draft's title but freezes after the first publish", async () => {
    const post = await createBlogPost({ title: "Birinchi", content: "a" });
    expect((await updateBlogPost(post!.id, { title: "Ikkinchi" }))!.slug).toBe("ikkinchi");

    const published = await updateBlogPost(post!.id, { status: "published" });
    expect(published!.publishedAt).toBeInstanceOf(Date);
    await updateBlogPost(post!.id, { status: "draft" });
    const retitled = await updateBlogPost(post!.id, { title: "Uchinchi", status: "published" });
    expect(retitled!.slug).toBe("ikkinchi");
    expect(retitled!.publishedAt).toEqual(published!.publishedAt);
  });

  test("search treats % literally; popular sorts by views", async () => {
    await createBlogPost({ title: "Issiqlik 50%", content: "a", status: "published" });
    const other = await createBlogPost({ title: "Boshqa", content: "b", status: "published" });
    await addBlogPostView(other!.slug);

    expect((await getPublishedBlogPosts({ ...listAll, q: "%" })).posts.map((p) => p.title)).toEqual(["Issiqlik 50%"]);
    expect((await getPublishedBlogPosts({ ...listAll, sort: "popular" })).posts[0]).toMatchObject({
      title: "Boshqa",
      views: 1,
    });
  });

  test("a written description survives text edits, an automatic one follows them", async () => {
    const post = await createBlogPost({ title: "A", content: "<p>Eski matn</p>" });
    expect((await updateBlogPost(post!.id, { content: "<p>Yangi matn</p>" }))!.excerpt).toBe("Yangi matn");

    await updateBlogPost(post!.id, { excerpt: "Qo'lda yozilgan" });
    expect((await updateBlogPost(post!.id, { content: "<p>Uchinchi</p>" }))!.excerpt).toBe("Qo'lda yozilgan");
    expect((await updateBlogPost(post!.id, { title: "B" }))!.excerpt).toBe("Qo'lda yozilgan");
    expect((await updateBlogPost(post!.id, { excerpt: "" }))!.excerpt).toBe("Uchinchi");
  });

  test("updateBlogPost returns null when the id doesn't exist", async () => {
    expect(await updateBlogPost(999, { title: "x" })).toBeNull();
  });
});
