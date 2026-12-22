// /blog — ro'yxat sahifasi. API chaqirilmaydi: teglar postlarga bog'liq emas,
// faqat botlar bosh sahifaning inglizcha teglarini ko'rmasligi kerak.
import { renderPage, type Env } from "../_lib/blog";

/** Blog ro'yxati uchun umumiy o'zbekcha teglar bilan index.html qaytaradi. */
export const onRequestGet: PagesFunction<Env> = ({ request, env }) =>
  renderPage(request, env, {
    title: "Blog",
    description:
      "Saidmurod Hamdam blogi: energoaudit, energiya tejash, texnologiya va shaxsiy kuzatuvlar haqida yozuvlar.",
    path: "/blog",
    type: "website",
  });

/** HEAD so'rovi ham shu javobni oladi. */
export const onRequestHead = onRequestGet;
