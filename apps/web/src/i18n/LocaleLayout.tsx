import { useEffect } from "react";
import { Navigate, Outlet, useParams } from "react-router-dom";
import { isLocale } from "./paths";
import { useLocale } from "./LocaleContext";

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

  if (!isLocale(paramLocale)) {
    return <Navigate to={`/${locale}`} replace />;
  }

  return <Outlet />;
}
