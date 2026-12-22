// Eski blogdan bir martalik importning sof o'zgartirishlari: HTML tozalash,
// slug va holat qoidalari, SQL yasash. Fayl va bazaga tegmaydi (buni
// db/import-blog.ts qiladi), shuning uchun alohida testlanadi.
import { toExcerpt } from "./blogText";

// Ko'chiriladigan postlar (BLOG_KOCHIRISH.md 3-bo'lim); 21–23 test postlar.
export const SELECTED_IDS = [28, 27, 24, 11, 10, 29, 26, 25, 5] as const;

// Buzuq slug'lar (apostrof o'rnida tire, oxirida tire) va juda uzunlari.
// Ro'yxatda yo'q id eski slug'ini saqlaydi.
const NEW_SLUGS: Record<number, string> = {
  27: "malumotingiz-qanday-qoldan-ketadi-va-uni-qanday-saqlab-qolish-mumkin",
  11: "insonlar-nega-pul-tolashdan-qochishadi",
  26: "aqlli-energetika-tarmoqlari-smart-grid",
  25: "malumotlarni-siqish-entropiya",
  5: "tartibsizlikdan-tartibga-nega-notionga-qaytdim",
};

// 29 bu ro'yxatda yo'q: import kunigacha chiqarilgan bo'lishi mumkin.
const FORCED_DRAFT_IDS = new Set([5, 25, 26]);

// Eski baza rasm tanlanmagan postga shu stok rasmni yozardi — u muqova emas.
const PLACEHOLDER_IMAGE_HOST = "encrypted-tbn0.gstatic.com";

// D1 bitta SQL buyrug'ini 100 000 baytgacha qabul qiladi.
const MAX_STATEMENT_BYTES = 100_000;

export interface OldPost {
  id: number;
  title: string;
  content: string;
  image: string | null;
  category: string | null;
  slug: string;
  status: string;
  visibility: string;
  views: number | null;
  created_at: string;
  updated_at: string | null;
}

export interface OldSubscriber {
  email: string;
  created_at: string | null;
  unsubscribe_token: string | null;
  unsubscribed_at: string | null;
}

/** ID bo'yicha yangi slug; jadvalda bo'lmasa eskisi qoladi. */
export function newSlug(post: Pick<OldPost, "id" | "slug">): string {
  return NEW_SLUGS[post.id] ?? post.slug;
}

/** Yopiq postlar chiqarilgan bo'lsa ham qoralama: yangi saytda ruxsat tekshiruvi yo'q. */
export function newStatus(post: Pick<OldPost, "id" | "status" | "visibility">): "draft" | "published" {
  if (FORCED_DRAFT_IDS.has(post.id)) return "draft";
  return post.status === "published" && post.visibility === "public" ? "published" : "draft";
}

// Rasmni <p> ichidan chiqaradi. Rasm atrofidagi ochiq inline teglar (strong, a)
// rasm oldidan yopilib, keyin qayta ochiladi — matn formati buzilmaydi.
function liftImages(inner: string, attributes: string): string {
  const open: { name: string; tag: string }[] = [];
  let out = "";
  let part = "";
  const flush = () => {
    const closed = part + [...open].reverse().map((t) => `</${t.name}>`).join("");
    if (!isBlank(closed)) out += `<p${attributes}>${closed.trim()}</p>`;
    part = open.map((t) => t.tag).join("");
  };
  for (const token of inner.split(/(<[^>]+>)/)) {
    if (/^<img\b/i.test(token)) {
      flush();
      out += token;
      continue;
    }
    const closing = /^<\/([a-z0-9]+)/i.exec(token);
    const opening = /^<([a-z0-9]+)/i.exec(token);
    if (closing) open.pop();
    else if (opening && opening[1] !== "br" && !token.endsWith("/>")) open.push({ name: opening[1]!, tag: token });
    part += token;
  }
  flush();
  return out;
}

// Ko'rinadigan hech narsasi yo'q bo'lak: faqat <br>, bo'shliq yoki bo'sh teglar.
function isBlank(html: string): boolean {
  return !/<(img|iframe|video)\b/i.test(html) && html.replace(/<[^>]*>/g, "").replace(/&nbsp;|\s/g, "") === "";
}

/** Quill HTML'ini Tiptap va yangi sayt uslubiga moslaydi; so'zlar o'zgarmaydi. */
export function cleanHtml(html: string, title: string, slugMap: ReadonlyMap<string, string>): string {
  // Kod bloklaridagi tab va bo'shliqlar mazmunning o'zi — tozalashdan oldin chetga olinadi.
  const codeBlocks: string[] = [];
  let out = html.replace(/<pre\b[^>]*ql-syntax[^>]*>([\s\S]*?)<\/pre>/gi, (_, code: string) => {
    codeBlocks.push(`<pre><code>${code}</code></pre>`);
    return `<pre-slot-${codeBlocks.length - 1}>`;
  });

  // Faqat matn qismlari: atribut ichidagi bo'shliqlarga tegilmaydi.
  out = out
    .split(/(<[^>]+>)/)
    .map((token) => (token.startsWith("<") ? token : token.replace(/(?:&nbsp;|\u00a0|\t| )+/g, " ")))
    .join("");

  out = out.replace(/<p(\s[^>]*)?>([\s\S]*?)<\/p>/gi, (match, attributes: string | undefined, inner: string) => {
    if (/<img\b/i.test(inner)) return liftImages(inner, attributes ?? "");
    if (isBlank(inner)) return "";
    return match.replace(/^(<p[^>]*>) +/i, "$1").replace(/ +<\/p>$/i, "</p>");
  });
  out = out.replace(/<(h[1-6])\b[^>]*>(?:\s|<br\s*\/?>|&nbsp;)*<\/\1>/gi, "");

  let imageNumber = 0;
  const alt = title.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  out = out.replace(/<img\b[^>]*>/gi, (img) => {
    imageNumber += 1;
    if (/\salt\s*=\s*("[^"]+"|'[^']+')/i.test(img)) return img;
    const bare = img.replace(/\salt(\s*=\s*(""|''))?(?=[\s/>])/i, "");
    return bare.replace(/\s*\/?>$/, ` alt="${alt} — rasm ${imageNumber}">`);
  });

  out = out.replace(
    /href=(["'])https?:\/\/(?:www\.)?blog\.saidmurod\.com\/post\/([^"'?#/]+)\/?([^"']*)\1/gi,
    (_, quote: string, slug: string, rest: string) => `href=${quote}/blog/${slugMap.get(slug) ?? slug}${rest}${quote}`,
  );

  return out.replace(/<pre-slot-(\d+)>/g, (_, index: string) => codeBlocks[Number(index)]!);
}

/** Ko'rinadigan so'zlar ro'yxati — tozalashda matn yo'qolmaganini solishtirish uchun. */
export function visibleWords(html: string): string[] {
  return html
    .replace(/<\/?(p|br|img|h[1-6]|ul|ol|li|blockquote|pre|div)\b[^>]*>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

// Eski baza ISO matn saqlaydi, yangisi unix soniya.
function unixSeconds(value: string | null): number | null {
  if (!value) return null;
  const time = Date.parse(value);
  if (Number.isNaN(time)) throw new Error(`Noto'g'ri sana: ${value}`);
  return Math.floor(time / 1000);
}

/** SQLite literal: faqat bitta tirnoq ikkilanadi, NUL belgisi olib tashlanadi. */
export function sqlLiteral(value: string | number | null): string {
  if (value === null) return "NULL";
  if (typeof value === "number") return String(value);
  return `'${value.replace(/\0/g, "").replace(/'/g, "''")}'`;
}

// Qayta ishga tushirish xavfsiz bo'lishi uchun doim upsert. Katta buyruqni D1
// rad etadi, shuning uchun jimgina yozib qo'ymasdan shu yerda to'xtaymiz.
function upsert(table: string, row: Record<string, string | number | null>, key: string, update: string[]): string {
  const statement =
    `INSERT INTO ${table} (${Object.keys(row).join(", ")}) VALUES (${Object.values(row).map(sqlLiteral).join(", ")})\n` +
    `ON CONFLICT(${key}) DO UPDATE SET ${update.join(", ")};`;
  const bytes = new TextEncoder().encode(statement).length;
  if (bytes > MAX_STATEMENT_BYTES) throw new Error(`${table}: SQL buyrug'i juda katta (${bytes} bayt)`);
  return statement;
}

/** Eski post qatorini yangi `blog_posts` qatoriga aylantiradi. */
export function toNewPost(post: OldPost, slugMap: ReadonlyMap<string, string>) {
  const status = newStatus(post);
  const content = cleanHtml(post.content, post.title, slugMap);
  const createdAt = unixSeconds(post.created_at);
  const cover = post.image?.startsWith("http") && !post.image.includes(PLACEHOLDER_IMAGE_HOST) ? post.image : null;
  return {
    slug: newSlug(post),
    title: post.title,
    excerpt: toExcerpt(content),
    content,
    cover_image: cover,
    // "all" — filtr tugmasining nomi, kategoriya emas (11-post).
    category: post.category === "all" ? "personal" : post.category,
    status,
    views: post.views ?? 0,
    published_at: status === "published" ? createdAt : null,
    created_at: createdAt,
    updated_at: unixSeconds(post.updated_at) ?? createdAt,
  };
}

/** Post upsert'i: ko'rishlar soni hech qachon kamaymaydi, yangi saytda yig'ilgani saqlanadi. */
export function postStatement(row: ReturnType<typeof toNewPost>): string {
  const overwrite = Object.keys(row)
    .filter((column) => column !== "slug" && column !== "views")
    .map((column) => `${column} = excluded.${column}`);
  return upsert("blog_posts", row, "slug", [...overwrite, "views = max(blog_posts.views, excluded.views)"]);
}

/** Obunachi upsert'i: token saqlanadi, bekor qilgan odam qayta obuna bo'lib qolmaydi. */
export function subscriberStatement(subscriber: OldSubscriber, makeToken: () => string): string {
  const row = {
    email: subscriber.email.trim(),
    unsubscribe_token: subscriber.unsubscribe_token || makeToken(),
    unsubscribed_at: unixSeconds(subscriber.unsubscribed_at),
    created_at: unixSeconds(subscriber.created_at) ?? Math.floor(Date.now() / 1000),
  };
  return upsert("blog_subscribers", row, "email", [
    "unsubscribed_at = coalesce(blog_subscribers.unsubscribed_at, excluded.unsubscribed_at)",
  ]);
}
