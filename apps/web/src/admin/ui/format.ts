// Admin panel faqat o'zbekcha, shuning uchun sana va nomlar saytning i18n'idan alohida.
const CATEGORY_LABELS: Record<string, string> = {
  energy: "Energetika",
  technology: "Texnologiya",
  personal: "Shaxsiy rivojlanish",
};

// Eski blogdan "all" va "uncategorized" kabi qiymatlar kelgan: hammasi bo'limsiz degani.
export function adminCategoryLabel(category: string | null) {
  if (!category || ["all", "uncategorized", "uncatagorized"].includes(category)) return "Bo'limsiz";
  return CATEGORY_LABELS[category] ?? category;
}

const pad = (n: number) => String(n).padStart(2, "0");

// 21.12.2026. Qo'lda, chunki ko'p brauzerda Intl'ning o'zbekcha ma'lumoti to'liq emas.
export function formatDay(value: string | number) {
  const d = new Date(value);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
}

export function formatDayTime(value: string | number) {
  const d = new Date(value);
  return `${formatDay(value)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
