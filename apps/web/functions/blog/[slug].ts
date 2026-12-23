// /blog/:slug — bitta post sahifasi. Havola Telegramga tashlanganda postning
// o'z sarlavhasi va rasmi chiqishi, yo'q yoki qoralama postga esa haqiqiy 404
// qaytishi uchun kerak (SPA o'zi har doim 200 beradi).
import {
  FALLBACK_IMAGE,
  SITE_URL,
  escapeHtml,
  fetchData,
  isPost,
  plainArticleHtml,
  renderPage,
  renderPlainPage,
  type Env,
} from "../_lib/blog";
import { PERSON } from "../_lib/person";

/** Postni API'dan olib, uning teglari bilan index.html qaytaradi. */
export const onRequestGet: PagesFunction<Env, "slug"> = async ({ request, env, params }) => {
  const slug = String(params.slug);
  const post = await fetchData(env, `/api/blog/${encodeURIComponent(slug)}`);

  if (post === null) {
    const meta = {
      title: "Post topilmadi",
      description: "Bunday post yo'q yoki u hali chiqarilmagan.",
      path: `/blog/${encodeURIComponent(slug)}`,
      type: "website" as const,
      noindex: true,
    };
    return renderPage(request, env, meta, 404);
  }
  if (!isPost(post)) return renderPlainPage(request, env);

  const path = `/blog/${encodeURIComponent(post.slug)}`;
  const description = post.excerpt || post.title;
  // To'liq Person emas: @id bosh sahifadagi yozuvga bog'laydi, telefon va email takrorlanmaydi.
  const author = { "@type": "Person", "@id": PERSON["@id"], name: PERSON.name, url: PERSON.url };
  return renderPage(request, env, {
    title: post.title,
    description,
    path,
    type: "article",
    image: post.coverImage,
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
    noscriptHtml: `<article><h1>${escapeHtml(post.title)}</h1>${plainArticleHtml(typeof post.content === "string" ? post.content : "")}</article>`,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description,
      image: [post.coverImage ? new URL(post.coverImage, SITE_URL).href : FALLBACK_IMAGE],
      datePublished: post.publishedAt ?? undefined,
      dateModified: post.updatedAt ?? post.publishedAt ?? undefined,
      inLanguage: "uz",
      mainEntityOfPage: `${SITE_URL}${path}`,
      author,
      publisher: author,
    },
  });
};

/** HEAD ham xuddi GET kabi holat kodini bersin (havola tekshiruvchilar 404'ni ko'rsin). */
export const onRequestHead = onRequestGet;
