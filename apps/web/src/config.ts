// API manzili. Production'da api.saidmurod.com: saytning o'zi bilan bitta domen
// bo'lmasa brauzer admin cookie'sini (SameSite=Lax) yubormaydi.
// VITE_API_URL boshqa manzilda sinash uchun, u berilsa ustun turadi.
export const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? (import.meta.env.PROD ? "https://api.saidmurod.com" : "http://localhost:8787");
