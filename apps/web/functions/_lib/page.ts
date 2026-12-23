// /uz, /en, /ru ostidagi sahifalar uchun umumiy handler. Botlar JS ishlatmaydi: busiz
// har bir sahifa ularga inglizcha bosh sahifa bo'lib ko'rinardi (sarlavha, canonical, rasm),
// yo'q manzil esa 200 qaytarardi. Matnlar saytning o'z i18n fayllaridan olinadi, ikki
// joyda yozilmasin. Yangi sahifa qo'shilsa PAGES'ga ham yoziladi, aks holda 404 bo'ladi.
import en from "../../src/i18n/en.json";
import ru from "../../src/i18n/ru.json";
import uz from "../../src/i18n/uz.json";
import { SITE_URL, fetchData, renderPage, renderPlainPage, type Env, type Locale } from "./blog";
import { homeSchema, profileSchema } from "./person";

type Dictionary = typeof en;

const DICTIONARIES: Record<Locale, Dictionary> = { en, uz, ru };

interface PageText {
  title: string;
  description: string;
  noindex?: boolean;
  jsonLd?: Record<string, unknown>;
}

// Kalit: til prefiksisiz yo'l. Sarlavhalar src/routes'dagi <Seo> bilan bir xil bo'lishi kerak.
const PAGES: Record<string, (t: Dictionary) => PageText> = {
  "": (t) => ({ ...t.seo.home, jsonLd: homeSchema() }),
  about: (t) => ({ ...t.seo.about, jsonLd: profileSchema() }),
  research: (t) => t.seo.research,
  cv: (t) => t.seo.cv,
  contact: (t) => t.seo.contact,
  privacy: (t) => t.seo.privacy,
  login: (t) => ({ ...t.seo.login, noindex: true }),
  account: (t) => ({ ...t.seo.account, noindex: true }),
  reset: (t) => ({ title: t.auth.reset.title, description: t.seo.login.description, noindex: true }),
};

function isProfession(value: unknown): value is { title: string; shortDescription: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "title" in value &&
    typeof value.title === "string" &&
    "shortDescription" in value &&
    typeof value.shortDescription === "string"
  );
}

// `null` — bunday sahifa yo'q, `undefined` — API javob bermadi (fetchData bilan bir xil ma'no).
async function findPage(env: Env, locale: Locale, segments: string[]): Promise<PageText | null | undefined> {
  const [section, slug] = segments;
  if (section === "professions" && slug && segments.length === 2) {
    const data = await fetchData(env, `/api/professions/${encodeURIComponent(slug)}?locale=${locale}`);
    if (data === null) return null;
    return isProfession(data) ? { title: data.title, description: data.shortDescription } : undefined;
  }
  const key = segments.join("/");
  return Object.hasOwn(PAGES, key) ? PAGES[key]?.(DICTIONARIES[locale]) : null;
}

/** Bitta til papkasi uchun handler yasaydi: functions/{uz,en,ru}/[[path]].ts shuni eksport qiladi. */
export function localePage(locale: Locale): PagesFunction<Env, "path"> {
  return async ({ request, env, params }) => {
    const segments = Array.isArray(params.path) ? params.path.filter(Boolean) : [];
    // Loyihalar ALTIV saytida, eski havolalar o'sha ro'yxatga boradi (src/config.ts dagi PORTFOLIO_URL bilan bir xil).
    if (segments.join("/") === "portfolio") return Response.redirect("https://altiv.uz/projects", 302);

    const page = await findPage(env, locale, segments);
    if (page === undefined) return renderPlainPage(request, env);

    const subPath = segments.map((segment) => `/${encodeURIComponent(segment)}`).join("");
    const image = `/og-${locale}.png`;
    if (page === null) {
      const { title, description } = DICTIONARIES[locale].notFound;
      return renderPage(request, env, { title, description, path: `/${locale}${subPath}`, type: "website", locale, image, noindex: true }, 404);
    }
    return renderPage(request, env, {
      ...page,
      path: `/${locale}${subPath}`,
      type: "website",
      locale,
      image,
      titleIncludesSiteName: segments.length === 0,
      alternates: [
        ...(["uz", "en", "ru"] as const).map((l) => ({ hreflang: l, href: `${SITE_URL}/${l}${subPath}` })),
        { hreflang: "x-default", href: `${SITE_URL}/en${subPath}` },
      ],
    });
  };
}
