import { useEffect } from "react";
import { Outlet, useLocation, useNavigationType, useParams } from "react-router-dom";
import { isLocale } from "./paths";
import { useLocale } from "./LocaleContext";
import { NotFound } from "../routes/NotFound";

// Route element mounted at "/:locale/*". Validates the URL segment and keeps
// LocaleContext in sync with it (covers direct loads, back/forward nav, and
// links that don't go through the locale dropdown).
export function LocaleLayout() {
  const { locale: paramLocale } = useParams();
  const { locale, setLocale } = useLocale();
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();

  // The router changes the URL without moving the page, so a new page would open
  // mid-scroll and "#section" links would do nothing. Back/forward (POP) is left to
  // the browser, which restores the previous position.
  useEffect(() => {
    if (navigationType === "POP") return;
    const section = hash ? document.getElementById(hash.slice(1)) : null;
    if (section) section.scrollIntoView();
    else window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, hash, key]);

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
