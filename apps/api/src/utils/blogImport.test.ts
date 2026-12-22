// blogImport o'zgartirishlari uchun testlar — to'qima ma'lumot bilan.
import { Database } from "bun:sqlite";
import { describe, expect, test } from "bun:test";
import { cleanHtml, newStatus, postStatement, subscriberStatement, toNewPost, visibleWords, type OldPost } from "./blogImport";

const post: OldPost = {
  id: 11,
  title: 'Sinov "post"',
  content: "<p>It's; a -- test</p>\n<p>ikkinchi qator</p>",
  image: "https://encrypted-tbn0.gstatic.com/x",
  category: "all",
  slug: "sinov-",
  status: "published",
  visibility: "public",
  views: 3,
  created_at: "2026-02-03T07:20:21.306Z",
  updated_at: null,
};

describe("cleanHtml", () => {
  const clean = (html: string) => cleanHtml(html, "T", new Map([["eski-", "yangi"]]));

  test("removes empty paragraphs and lifts images out of them", () => {
    expect(clean('<p><br></p><p><strong>a<img src="x">b</strong></p>')).toBe(
      '<p><strong>a</strong></p><img src="x" alt="T — rasm 1"><p><strong>b</strong></p>',
    );
  });

  test("converts Quill code blocks without touching their whitespace", () => {
    expect(clean('<pre class="ql-syntax" spellcheck="false">a\t\tb\n  c</pre><p>\tx&nbsp;&nbsp;y</p>')).toBe(
      "<pre><code>a\t\tb\n  c</code></pre><p>x y</p>",
    );
  });

  test("rewrites old blog links to the new slug", () => {
    expect(clean('<a href="https://blog.saidmurod.com/post/eski-">h</a>')).toBe('<a href="/blog/yangi">h</a>');
  });

  test("keeps every word", () => {
    const html = "<p><strong>a</strong>&nbsp;b<br>c</p><ul><li>d</li></ul>";
    expect(visibleWords(clean(html))).toEqual(["a", "b", "c", "d"]);
  });
});

describe("import rules", () => {
  test("forces chosen ids and non-public posts to draft", () => {
    expect(newStatus({ id: 25, status: "published", visibility: "public" })).toBe("draft");
    expect(newStatus({ id: 29, status: "published", visibility: "public" })).toBe("published");
    expect(newStatus({ id: 28, status: "published", visibility: "restricted" })).toBe("draft");
  });

  test("throws on a statement D1 would reject", () => {
    const row = toNewPost({ ...post, content: "a".repeat(101_000) }, new Map());
    expect(() => postStatement(row)).toThrow();
  });
});

describe("generated SQL", () => {
  const db = new Database(":memory:");
  db.exec(`CREATE TABLE blog_posts (id INTEGER PRIMARY KEY, slug TEXT UNIQUE, title, excerpt, content, cover_image,
    category, status, views, published_at, created_at, updated_at);
    CREATE TABLE blog_subscribers (id INTEGER PRIMARY KEY, email TEXT UNIQUE, unsubscribe_token TEXT UNIQUE,
    unsubscribed_at, created_at);`);

  test("re-running neither duplicates nor lowers views, and keeps quotes and newlines", () => {
    const sql = postStatement(toNewPost(post, new Map()));
    db.exec(sql);
    db.exec("UPDATE blog_posts SET views = 40");
    db.exec(sql);
    const rows = db.query("SELECT * FROM blog_posts").all();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      views: 40,
      content: post.content,
      cover_image: null,
      category: "personal",
      published_at: 1770103221,
    });
  });

  test("never re-subscribes and keeps the first token", () => {
    const subscriber = { email: "a@example.test", created_at: null, unsubscribe_token: null, unsubscribed_at: null };
    db.exec(subscriberStatement(subscriber, () => "first"));
    db.exec("UPDATE blog_subscribers SET unsubscribed_at = 5");
    db.exec(subscriberStatement(subscriber, () => "second"));
    expect(db.query("SELECT unsubscribe_token t, unsubscribed_at u FROM blog_subscribers").all()).toEqual([
      { t: "first", u: 5 },
    ]);
  });
});
