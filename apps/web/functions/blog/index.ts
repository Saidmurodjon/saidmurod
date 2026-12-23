// /blog — ro'yxat sahifasi. API chaqirilmaydi: teglar postlarga bog'liq emas,
// faqat botlar bosh sahifaning inglizcha teglarini ko'rmasligi kerak.
import uz from "../../src/i18n/uz.json";
import { renderPage, type Env } from "../_lib/blog";

/** Blog ro'yxati uchun umumiy o'zbekcha teglar bilan index.html qaytaradi. */
export const onRequestGet: PagesFunction<Env> = ({ request, env }) =>
  renderPage(request, env, {
    ...uz.seo.blog,
    path: "/blog",
    type: "website",
  });

/** HEAD so'rovi ham shu javobni oladi. */
export const onRequestHead = onRequestGet;
