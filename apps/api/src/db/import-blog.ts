// Eski blog D1 eksportidan (`wrangler d1 export`) yangi baza uchun SQL fayl
// yasaydi. Tarmoqqa chiqmaydi, xat yubormaydi, bazaga o'zi yozmaydi — natijani
// ko'rib chiqib `wrangler d1 execute` bilan qo'llash uchun.
// Ishlatish: bun run src/db/import-blog.ts <old-blog-export.sql> <output.sql>
import { Database } from "bun:sqlite";
import {
  SELECTED_IDS,
  newSlug,
  postStatement,
  subscriberStatement,
  toNewPost,
  visibleWords,
  type OldPost,
  type OldSubscriber,
} from "../utils/blogImport";

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error("Ishlatish: bun run src/db/import-blog.ts <old-blog-export.sql> <output.sql>");
  process.exit(1);
}

const old = new Database(":memory:");
old.exec(await Bun.file(input).text());

const posts = old
  .query<OldPost, number[]>(`SELECT * FROM posts WHERE id IN (${SELECTED_IDS.map(() => "?").join(",")}) ORDER BY id`)
  .all(...SELECTED_IDS);
// Yarim import jimgina o'tib ketmasin.
const missing = SELECTED_IDS.filter((id) => !posts.some((post) => post.id === id));
if (missing.length) throw new Error(`Eksportda post yo'q: ${missing.join(", ")}`);

const slugMap = new Map(posts.map((post) => [post.slug, newSlug(post)]));
const subscribers = old.query<OldSubscriber, []>("SELECT * FROM subscribers ORDER BY id").all();

const statements: string[] = [];
const report = posts.map((post) => {
  const row = toNewPost(post, slugMap);
  statements.push(postStatement(row));
  if (visibleWords(post.content).join(" ") !== visibleWords(row.content).join(" ")) {
    throw new Error(`Post ${post.id}: tozalashdan keyin matn o'zgardi`);
  }
  return { id: post.id, slug: row.slug, status: row.status };
});
for (const subscriber of subscribers) {
  statements.push(subscriberStatement(subscriber, () => crypto.randomUUID().replaceAll("-", "")));
}

await Bun.write(output, `${statements.join("\n")}\n`);

// Obunachi emaillari ataylab chiqarilmaydi — faqat son.
console.table(report);
console.log(`Postlar: ${posts.length}, obunachilar: ${subscribers.length} → ${output}`);
