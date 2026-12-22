// /blog va /blog/:slug uchun umumiy o'ram: ko'rinadigan tilni o'zbekchaga
// majburlaydi va sahifadan sahifaga o'tganda tepaga qaytaradi.
import { useEffect } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";
import { ForcedLocaleProvider } from "../../i18n/LocaleContext";

// Scroll faqat yangi o'tishda (PUSH/REPLACE) tepaga qaytadi: "orqaga" bosganda
// brauzer o'quvchini ro'yxatdagi eski joyiga qaytara olishi kerak.
export function BlogLayout() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType !== "POP") window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <ForcedLocaleProvider locale="uz">
      <Outlet />
    </ForcedLocaleProvider>
  );
}
