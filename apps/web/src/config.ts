// API manzili. Production'da doim api.saidmurod.com: saytning o'zi bilan bitta
// domen bo'lmasa brauzer kirish cookie'sini (SameSite=Lax) yubormaydi. Shu sabab
// VITE_API_URL faqat lokal ishda hisobga olinadi: Pages sozlamasida eski
// workers.dev manzili qolgan va u kirishni jimgina buzardi.
export const API_BASE_URL = import.meta.env.PROD
  ? "https://api.saidmurod.com"
  : (import.meta.env.VITE_API_URL ?? "http://localhost:8787");

// Loyihalar shu saytda takrorlanmaydi: ularning yagona ro'yxati ALTIV saytida yuritiladi.
export const PORTFOLIO_URL = "https://altiv.uz/projects";
