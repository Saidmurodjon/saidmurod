// Blog Pages Function'lari uchun umumiy qism: API'dan o'qish va <head> teglarini
// almashtirish. Sayt SPA bo'lgani va Telegram/Facebook botlari JS ishlatmagani
// uchun teglar server tomonida HTML ichiga yozilishi shart. Bu faylda
// onRequest yo'q, shuning uchun Pages uni route deb hisoblamaydi.

export const SITE_URL = "https://saidmurod.com";
export const SITE_NAME = "Saidmurod Hamdam";
/** Muqovasiz postlar va ro'yxat sahifasi uchun umumiy rasm (public/og-blog.png). */
export const FALLBACK_IMAGE = `${SITE_URL}/og-blog.png`;

// VITE_API_URL faqat build paytida mavjud, Function'ga yetib kelmaydi — shu
// sababli production manzili shu yerda; lokal sinovda API_URL bilan almashtiriladi.
const PRODUCTION_API_URL = "https://api.saidmurod.com";

export interface Env {
  ASSETS: { fetch: (input: URL) => Promise<Response> };
  API_URL?: string;
}

export type Locale = "uz" | "en" | "ru";

const OG_LOCALE: Record<Locale, string> = { uz: "uz_UZ", en: "en_US", ru: "ru_RU" };

export interface PostSummary {
  slug: string;
  publishedAt: string | null;
  updatedAt: string | null;
}

export interface Post extends PostSummary {
  title: string;
  excerpt: string;
  coverImage: string | null;
  content?: string;
}

export interface Meta {
  title: string;
  description: string;
  path: string;
  type: "website" | "article";
  /** Ko'rsatilmasa "uz": blog faqat o'zbekcha. */
  locale?: Locale;
  /** `title` allaqachon to'liq (bosh sahifa): oxiriga yana ism qo'shilmasin. */
  titleIncludesSiteName?: boolean;
  /** Boshqa tildagi nusxalar uchun hreflang havolalari. */
  alternates?: { hreflang: string; href: string }[];
  image?: string | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
  noindex?: boolean;
  jsonLd?: Record<string, unknown>;
  /** JS ishlatmaydigan botlar uchun matn (tayyor, xavfsiz HTML); `<noscript>` ichiga tushadi. */
  noscriptHtml?: string;
}

/**
 * API'dan `data` qismini o'qiydi. `null` — bunday yozuv yo'q (haqiqiy 404),
 * `undefined` — API ishlamayapti. Ikkisi ajratilgan, chunki API uzilganda
 * mavjud postga 404 berib, uni qidiruv indeksidan tushirib yubormaslik kerak.
 */
export async function fetchData(env: Env, path: string): Promise<unknown> {
  try {
    const res = await fetch(`${env.API_URL || PRODUCTION_API_URL}${path}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(4000),
    });
    if (res.status === 404) return null;
    if (!res.ok) return undefined;
    const body: unknown = await res.json();
    return typeof body === "object" && body !== null && "data" in body ? body.data : undefined;
  } catch {
    return undefined;
  }
}

/** API javobi haqiqatan post ekanini tekshiradi — noto'g'ri shakldagi javob sahifani yiqitmasin. */
export function isPost(value: unknown): value is Post {
  return (
    typeof value === "object" &&
    value !== null &&
    "slug" in value &&
    typeof value.slug === "string" &&
    "title" in value &&
    typeof value.title === "string"
  );
}

/** HTML/XML atributi va matni uchun ekranlash: sarlavha admin kiritgan erkin matn. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const PLAIN_TAGS = /^<(\/?)(p|h[1-6]|ul|ol|li|blockquote|pre|code|strong|em|table|tr|th|td)(?=[\s>\/])/i;

/**
 * Post HTML'idan faqat matn va atributsiz oddiy teglarni qoldiradi. DOMPurify Worker'da
 * ishlamaydi (DOM yo'q), shuning uchun tozalash emas, qayta yig'ish: ro'yxatda yo'q teg
 * ham, birorta atribut ham chiqmaydi, demak skript o'tolmaydi.
 */
export function plainArticleHtml(html: string): string {
  return html
    .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, "")
    .split(/(<[^>]*>)/)
    .map((part) => {
      const tag = PLAIN_TAGS.exec(part);
      if (tag) return `<${tag[1]}${tag[2]?.toLowerCase()}>`;
      if (/^<[^>]*>$/.test(part)) return " ";
      return part.replace(/</g, "&lt;").replace(/>/g, "&gt;");
    })
    .join("");
}

function renderTags(meta: Meta): string {
  const url = `${SITE_URL}${meta.path}`;
  const image = meta.image ? new URL(meta.image, SITE_URL).href : FALLBACK_IMAGE;
  const fullTitle = meta.titleIncludesSiteName ? meta.title : `${meta.title} · ${SITE_NAME}`;
  // O'lcham faqat o'zimiz yasagan rasmlar uchun ma'lum.
  const isOwnImage = image.startsWith(`${SITE_URL}/og-`);
  const tag = (attr: "name" | "property", key: string, content: string) =>
    `<meta ${attr}="${key}" content="${escapeHtml(content)}">`;

  return [
    `<title>${escapeHtml(fullTitle)}</title>`,
    tag("name", "description", meta.description),
    tag("name", "robots", meta.noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large"),
    meta.noindex ? "" : `<link rel="canonical" href="${escapeHtml(url)}">`,
    tag("property", "og:type", meta.type),
    tag("property", "og:site_name", SITE_NAME),
    ...(meta.noindex ? [] : (meta.alternates ?? [])).map(
      ({ hreflang, href }) => `<link rel="alternate" hreflang="${hreflang}" href="${escapeHtml(href)}">`,
    ),
    tag("property", "og:locale", OG_LOCALE[meta.locale ?? "uz"]),
    tag("property", "og:title", meta.title),
    tag("property", "og:description", meta.description),
    tag("property", "og:url", url),
    tag("property", "og:image", image),
    isOwnImage ? tag("property", "og:image:width", "1200") : "",
    isOwnImage ? tag("property", "og:image:height", "630") : "",
    tag("name", "twitter:card", "summary_large_image"),
    tag("name", "twitter:title", meta.title),
    tag("name", "twitter:description", meta.description),
    tag("name", "twitter:image", image),
    meta.publishedAt ? tag("property", "article:published_time", meta.publishedAt) : "",
    meta.updatedAt && meta.type === "article" ? tag("property", "article:modified_time", meta.updatedAt) : "",
    // `<` unicode ko'rinishida: matndagi "</script>" blokni yopib yubora olmaydi.
    meta.jsonLd
      ? `<script type="application/ld+json">${JSON.stringify(meta.jsonLd).replace(/</g, "\\u003c")}</script>`
      : "",
  ]
    .filter(Boolean)
    .join("\n    ");
}

// "/index.html" emas, "/": Pages /index.html so'rovini 308 bilan "/" ga
// yo'naltiradi va HTML o'rniga bo'sh javob kelardi.
function fetchShell(request: Request, env: Env): Promise<Response> {
  return env.ASSETS.fetch(new URL("/", request.url));
}

/**
 * Tayyor index.html'dagi statik teglarni olib tashlab, sahifaga moslarini yozadi.
 * Avval o'chirib keyin qo'shiladi — bot bir xil tegning birinchisini o'qiydi,
 * takror qolsa umumiy sarlavha yutib chiqardi.
 */
export async function renderPage(request: Request, env: Env, meta: Meta, status = 200): Promise<Response> {
  const shell = await fetchShell(request, env);
  if (!shell.ok) return shell;

  const headers = new Headers(shell.headers);
  headers.delete("etag");
  headers.delete("content-length");
  headers.set("cache-control", "public, max-age=0, must-revalidate");
  if (meta.noindex) headers.set("x-robots-tag", "noindex, nofollow");

  const remove = { element: (element: Element) => void element.remove() };
  return new HTMLRewriter()
    .on("html", { element: (element) => void element.setAttribute("lang", meta.locale ?? "uz") })
    .on("title", remove)
    .on('meta[name="description"]', remove)
    .on('meta[name="robots"]', remove)
    .on('meta[name^="twitter:"]', remove)
    .on('meta[property^="og:"]', remove)
    .on('link[rel="canonical"]', remove)
    .on("head", { element: (element) => void element.append(`    ${renderTags(meta)}\n  `, { html: true }) })
    .on("body", {
      element: (element) => {
        if (meta.noscriptHtml) element.append(`<noscript>${meta.noscriptHtml}</noscript>\n  `, { html: true });
      },
    })
    .transform(new Response(shell.body, { status, headers }));
}

/**
 * API javob bermaganda umumiy sahifa (faqat canonical'siz): React keyin o'zi qayta urinadi.
 * Keshlanmaydi, aks holda uzilish tugagach ham umumiy teglar qolib ketardi.
 */
export async function renderPlainPage(request: Request, env: Env): Promise<Response> {
  const shell = await fetchShell(request, env);
  const headers = new Headers(shell.headers);
  headers.delete("etag");
  headers.delete("content-length");
  headers.set("cache-control", "no-store");
  // Statik canonical /en ga qaraydi: qolsa, uzilish paytida kelgan bot bu sahifani
  // bosh sahifaning nusxasi deb hisoblardi. To'g'risini React qo'yadi.
  const remove = { element: (element: Element) => void element.remove() };
  return new HTMLRewriter()
    .on('link[rel="canonical"]', remove)
    .on('meta[property="og:url"]', remove)
    .transform(new Response(shell.body, { status: shell.status, headers }));
}
