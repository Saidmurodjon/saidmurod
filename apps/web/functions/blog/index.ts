// /blog — ro'yxat sahifasi. Teglar o'zbekcha bo'ladi, postlar ro'yxati esa `<noscript>` ga
// yoziladi: JS ishlatmaydigan qidiruv botlari maqolalarga faqat shu havolalardan o'tadi.
import uz from "../../src/i18n/uz.json";
import { escapeHtml, fetchData, isPost, renderPage, type Env } from "../_lib/blog";

/** Blog ro'yxati uchun umumiy o'zbekcha teglar bilan index.html qaytaradi. */
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const data = await fetchData(env, "/api/blog?limit=500");
  // API ishlamasa ro'yxat bo'sh qoladi, sahifa esa baribir ochiladi.
  const posts = data && typeof data === "object" && "posts" in data && Array.isArray(data.posts) ? data.posts.filter(isPost) : [];
  const items = posts.map(
    (post) => `<li><a href="/blog/${encodeURIComponent(post.slug)}">${escapeHtml(post.title)}</a><p>${escapeHtml(post.excerpt)}</p></li>`,
  );
  return renderPage(request, env, {
    ...uz.seo.blog,
    path: "/blog",
    type: "website",
    noscriptHtml: items.length > 0 ? `<ul>${items.join("")}</ul>` : undefined,
  });
};

/** HEAD so'rovi ham shu javobni oladi. */
export const onRequestHead = onRequestGet;
