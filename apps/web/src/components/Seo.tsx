import { useLocale } from "../i18n/LocaleContext";
import { LOCALES } from "../i18n/paths";

const SITE_URL = "https://saidmurod.com";
const SITE_NAME = "Saidmurod Hamdam";
const DEFAULT_LOCALE = "en";
// functions/_lib/blog.ts bilan bir xil: Open Graph til_DAVLAT ko'rinishini talab qiladi.
const OG_LOCALE = { uz: "uz_UZ", en: "en_US", ru: "ru_RU" };

// React 19 hoists <title>/<meta>/<link> rendered anywhere in the tree into
// <head> automatically, so a plain component (no head-management library)
// is enough to give every route its own tags.
export function Seo({
  title,
  description,
  path,
  noindex = false,
  titleIncludesSiteName = false,
  localized = true,
  type = "website",
  image,
}: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  /** Set when `title` is already a full page title (e.g. the homepage's "Name — tagline") that shouldn't get " · Name" appended again. */
  titleIncludesSiteName?: boolean;
  /** false for pages that exist in one language only (blog): no locale prefix, no hreflang. */
  localized?: boolean;
  type?: "website" | "article";
  image?: string;
}) {
  const { locale } = useLocale();
  const canonical = localized ? `${SITE_URL}/${locale}${path}` : `${SITE_URL}${path}`;
  // Rasm berilmasa umumiy kartochka: ulashilgan havola rasmsiz chiqmasin.
  const ogImage = image ?? `${SITE_URL}/${localized ? `og-${locale}` : "og-blog"}.png`;
  const fullTitle = titleIncludesSiteName ? title : `${title} · ${SITE_NAME}`;

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {/* 404 sahifada (path="") canonical bosh sahifani ko'rsatib qolmasin. */}
      {!(noindex && path === "") && <link rel="canonical" href={canonical} />}
      {noindex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <>
          <meta name="robots" content="index, follow, max-image-preview:large" />
          {localized && (
            <>
              {LOCALES.map((l) => (
                <link key={l} rel="alternate" hrefLang={l} href={`${SITE_URL}/${l}${path}`} />
              ))}
              <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}/${DEFAULT_LOCALE}${path}`} />
            </>
          )}
        </>
      )}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:locale" content={OG_LOCALE[locale]} />
      <meta property="og:image" content={ogImage} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
    </>
  );
}
