// /sitemap.xml — statik sahifalar (uch til, hreflang bilan) + /blog + chiqarilgan
// postlar. Postlar admin paneldan qo'shilgani uchun sitemap build paytida emas,
// so'rov paytida yasaladi; public/sitemap.xml bo'lsa, u buni to'sib qo'yardi.
// Yo'nalishlar ham API'dan olinadi: admin yashirgan yo'nalish sitemap'da qolmasin.
import { SITE_URL, escapeHtml, fetchData, isPost, type Env, type PostSummary } from "./_lib/blog";

const LOCALES = ["en", "uz", "ru"];
const PAGES: [path: string, priority: string][] = [
  ["", "1.0"],
  ["/research", "0.7"],
  ["/about", "0.6"],
  ["/cv", "0.6"],
  ["/contact", "0.6"],
  ["/privacy", "0.3"],
];

// Uch tilda bor sahifalar: har til uchun alohida yozuv, hreflang bilan.
function localizedEntries(pages: [path: string, priority: string][]): string[] {
  return pages.flatMap(([path, priority]) => {
    const alternates = [...LOCALES, "x-default"]
      .map((lang) => {
        const target = lang === "x-default" ? "en" : lang;
        return `    <xhtml:link rel="alternate" hreflang="${lang}" href="${SITE_URL}/${target}${path}" />`;
      })
      .join("\n");
    return LOCALES.map(
      (locale) =>
        `  <url>\n    <loc>${SITE_URL}/${locale}${path}</loc>\n${alternates}\n    <priority>${priority}</priority>\n  </url>`,
    );
  });
}

function entry(path: string, priority: string, date?: string | null): string {
  const lastmod = date ? `\n    <lastmod>${escapeHtml(date.slice(0, 10))}</lastmod>` : "";
  return `  <url>\n    <loc>${SITE_URL}${escapeHtml(path)}</loc>${lastmod}\n    <priority>${priority}</priority>\n  </url>`;
}

// `null` — API yetib bo'lmadi; chaqiruvchi to'liq bo'lmagan javobni keshlamaydi.
async function fetchAllPosts(env: Env): Promise<PostSummary[] | null> {
  const posts: PostSummary[] = [];
  // API bir so'rovda ko'pi bilan 500 ta beradi.
  for (let offset = 0; ; offset += 500) {
    const data = await fetchData(env, `/api/blog?limit=500&offset=${offset}`);
    if (typeof data !== "object" || data === null || !("posts" in data) || !Array.isArray(data.posts)) return null;
    posts.push(...data.posts.filter(isPost));
    if (data.posts.length < 500) return posts;
  }
}

// `null` — API yetib bo'lmadi (fetchAllPosts bilan bir xil shart).
async function fetchProfessionPaths(env: Env): Promise<string[] | null> {
  const data = await fetchData(env, "/api/professions");
  if (!Array.isArray(data)) return null;
  return data.flatMap((item: unknown) =>
    typeof item === "object" && item !== null && "slug" in item && typeof item.slug === "string"
      ? [`/professions/${encodeURIComponent(item.slug)}`]
      : [],
  );
}

/** Sitemap XML'ini yig'adi; API ishlamasa ham statik qism qaytadi. */
export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const [posts, professionPaths] = await Promise.all([fetchAllPosts(env), fetchProfessionPaths(env)]);
  const dates = (posts ?? []).map((post) => post.updatedAt ?? post.publishedAt);
  const newest = dates.filter((date) => date !== null).sort().pop();

  const urls = [
    ...localizedEntries(PAGES),
    ...localizedEntries((professionPaths ?? []).map((path) => [path, "0.6"])),
    entry("/blog", "0.8", newest),
    ...(posts ?? []).map((post) =>
      entry(`/blog/${encodeURIComponent(post.slug)}`, "0.7", post.updatedAt ?? post.publishedAt),
    ),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`;

  return new Response(xml, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": posts && professionPaths ? "public, max-age=3600" : "no-store",
    },
  });
};
