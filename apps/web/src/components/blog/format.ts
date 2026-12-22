// Blog yozuvlarining sana, bo'lim nomi va o'qish vaqtini bir xil ko'rsatish.
import type { Locale } from "@saidmurod/shared";

const UZ_MONTHS = [
  "yanvar", "fevral", "mart", "aprel", "may", "iyun",
  "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr",
];

// Bular "bo'limsiz" degani: eski blogdan shunday kelgan, o'quvchiga ko'rsatilmaydi.
const NO_CATEGORY = ["all", "uncategorized", "uncatagorized"];

// O'zbekcha oy nomlari qo'lda: ko'p brauzerlarda Intl "uz-UZ" uchun
// ma'lumot to'liq emas va "M12" kabi natija beradi.
export function formatPostDate(value: string, locale: Locale) {
  const date = new Date(value);
  if (locale === "uz") return `${date.getDate()} ${UZ_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
  return date.toLocaleDateString(locale === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
}

// Kartada bo'sh yoki ma'nosiz yorliq chiqmasligi uchun.
export function hasCategory(category: string | null): category is string {
  return Boolean(category) && !NO_CATEGORY.includes(category as string);
}

// Tarjimasi yo'q yangi bo'lim kalit ko'rinishida emas, o'z nomi bilan chiqadi.
export function categoryLabel(category: string, t: (key: string) => string) {
  const key = `blog.categories.${category}`;
  const label = t(key);
  return label === key ? category : label;
}

// 200 so'z/daqiqa — eski blogdagi hisob bilan bir xil, raqamlar o'zgarib qolmasin.
export function readingMinutes(html: string) {
  const words = html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").split(/\s+/).filter(Boolean);
  return Math.max(1, Math.round(words.length / 200));
}
