// Footer yoki skroll qilingan header orqali ochilgan sahifa boshidan ko'rinsin.
// "Orqaga" bosilganda brauzer eski joyga qaytaradi, unga tegilmaydi.
import { useEffect } from "react";
import { useNavigationType } from "react-router-dom";

export function useScrollTop() {
  const navigationType = useNavigationType();
  useEffect(() => {
    if (navigationType !== "POP") window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
