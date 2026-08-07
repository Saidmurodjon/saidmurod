import { useEffect } from "react";
import { Outlet, useParams } from "react-router-dom";
import { isLocale } from "./paths";
import { useLocale } from "./LocaleContext";
import { NotFound } from "../routes/NotFound";

// Route element mounted at "/:locale/*". Validates the URL segment and keeps
// LocaleContext in sync with it (covers direct loads, back/forward nav, and
// links that don't go through the locale dropdown).
export function LocaleLayout() {
  const { locale: paramLocale } = useParams();
  const { locale, setLocale } = useLocale();

  useEffect(() => {
    if (isLocale(paramLocale) && paramLocale !== locale) {
      setLocale(paramLocale);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramLocale]);

  // <html lang> must track the active locale for accessibility and SEO
  // (search engines use it to serve the right localized result).
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  if (!isLocale(paramLocale)) {
    // An invalid first segment (e.g. a stale link from the old blog that
    // used to live on this domain) is a real 404, not a redirect to home —
    // redirecting would silently mask broken links from users and search engines.
    return <NotFound />;
  }

  return <Outlet />;
}
