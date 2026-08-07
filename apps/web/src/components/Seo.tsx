import { useLocale } from "../i18n/LocaleContext";
import { LOCALES } from "../i18n/paths";

const SITE_URL = "https://saidmurod.com";
const SITE_NAME = "Saidmurod Hamdam";
const DEFAULT_LOCALE = "en";

// React 19 hoists <title>/<meta>/<link> rendered anywhere in the tree into
// <head> automatically, so a plain component (no head-management library)
// is enough to give every route its own tags.
export function Seo({
  title,
  description,
  path,
  noindex = false,
  titleIncludesSiteName = false,
}: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  /** Set when `title` is already a full page title (e.g. the homepage's "Name — tagline") that shouldn't get " · Name" appended again. */
  titleIncludesSiteName?: boolean;
}) {
  const { locale } = useLocale();
  const canonical = `${SITE_URL}/${locale}${path}`;
  const fullTitle = titleIncludesSiteName ? title : `${title} · ${SITE_NAME}`;

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      {noindex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <>
          <meta name="robots" content="index, follow" />
          {LOCALES.map((l) => (
            <link key={l} rel="alternate" hrefLang={l} href={`${SITE_URL}/${l}${path}`} />
          ))}
          <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}/${DEFAULT_LOCALE}${path}`} />
        </>
      )}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:locale" content={locale} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
    </>
  );
}
