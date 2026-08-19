// blog.saidmurod.com dagi ommaviy postlarni olib, /research sahifasi uchun
// qisqartirilgan shaklga o'giradi. Blog alohida loyiha (Desktop/blog, o'z
// repo'si va o'z Neon DB'si) - bizda uning bazasiga kirish yo'q, faqat
// ommaviy HTTP API'si bor.
//
// Nega proxy: blog API'si `saidmurod.com` uchun `Access-Control-Allow-Origin`
// yubormaydi, shuning uchun brauzerdan to'g'ridan-to'g'ri fetch CORS'da
// bloklanadi. Server-server so'rovda CORS umuman qo'llanmaydi, ustiga bu yerda
// javobni keshlash va bir xil `{ data }` formatiga keltirish imkoni bor.
import { z } from "zod";
import type { BlogPost } from "@saidmurod/shared";

const BLOG_POSTS_ENDPOINT = "https://blog.saidmurod.com/api/post/getposts";
const BLOG_POST_BASE_URL = "https://blog.saidmurod.com/post";

// Blog'dan har doim shuncha post olinadi (chaqiruvchi so'ragan `limit`dan
// qat'i nazar), shunda bitta kesh yozuvi turli limitlarga xizmat qiladi.
const FETCH_COUNT = 12;

// Bitta chaqiruv blog tomonda 3 ta SQL so'roviga aylanadi va u yerda
// 15 daqiqada 100 so'rovlik rate-limit bor. /research har ochilganda tashqi
// so'rov yubormaslik uchun javob qisqa muddatga eslab qolinadi.
const CACHE_TTL_MS = 5 * 60 * 1000;

let cache: { fetchedAt: number; posts: BlogPost[] } | null = null;

// Blog javobidan bizga kerak maydonlar. Blog o'z sxemasini bizdan so'ramay
// o'zgartirishi mumkin, shuning uchun javob `unknown` sifatida qabul qilinib
// zod orqali tekshiriladi - sahifada jimgina `undefined` chiqishidan ko'ra
// so'rovning ochiq xato berishi afzal.
const blogResponseSchema = z.object({
  posts: z.array(
    z.object({
      id: z.number(),
      title: z.string(),
      slug: z.string(),
      content: z.string(),
      category: z.string().nullable(),
      created_at: z.string(),
    }),
  ),
});

// Post HTML'idan qisqa matn ajratadi. Bu xavfsizlik chorasi EMAS - matn
// React orqali oddiy tekst sifatida chiqadi va React o'zi escape qiladi;
// bu funksiya faqat teglar/entity'lar ro'yxatda ko'rinib qolmasligi uchun.
function toExcerpt(html: string, maxLength: number) {
  const text = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > maxLength ? `${text.slice(0, maxLength).trimEnd()}…` : text;
}

async function fetchBlogPosts(): Promise<BlogPost[]> {
  const response = await fetch(`${BLOG_POSTS_ENDPOINT}?limit=${FETCH_COUNT}`, {
    headers: { accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Blog API responded with ${response.status}`);
  }

  const parsed = blogResponseSchema.parse(await response.json());
  return parsed.posts.map((post) => ({
    id: post.id,
    title: post.title,
    slug: post.slug,
    url: `${BLOG_POST_BASE_URL}/${post.slug}`,
    // Blog'da kategoriyasiz postlar "all"/"uncategorized" deb belgilanadi -
    // bular foydalanuvchiga hech narsa aytmaydi, shuning uchun ko'rsatilmaydi.
    category: post.category && post.category !== "all" && post.category !== "uncategorized" ? post.category : null,
    excerpt: toExcerpt(post.content, 160),
    publishedAt: post.created_at,
  }));
}

// `limit` - nechta post qaytarilishi. Blog API'si allaqachon faqat
// `status = 'published'` va `visibility = 'public'` postlarni beradi,
// shuning uchun bu yerda qo'shimcha filtr kerak emas.
export async function getBlogPosts(limit: number): Promise<BlogPost[]> {
  if (!cache || Date.now() - cache.fetchedAt >= CACHE_TTL_MS) {
    cache = { fetchedAt: Date.now(), posts: await fetchBlogPosts() };
  }
  return cache.posts.slice(0, limit);
}
