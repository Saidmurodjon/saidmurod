// Barcha HTML sahifalarga xavfsizlik sarlavhalari. public/_headers emas, shu yerda: CSP
// har so'rovda yangi nonce talab qiladi. Cloudflare bot himoyasi sahifaga o'z inline
// skriptini qo'shadi va nonce'ni shu sarlavhadan o'qib oladi; nonce'siz u bloklanardi,
// 'unsafe-inline' esa CSP'ni foydasiz qilardi. Statik fayllar bu yerga kelmaydi (public/_routes.json).

// style 'unsafe-inline': React `style` atributlari va Tiptap muharriri ishlatadi.
// Rasm va video istalgan https manzildan: eski postlar va akkaunt rasmlari turli joyda turadi.
// 'wasm-unsafe-eval': CV sahifasidagi pdf.js ba'zi rasmlarni WebAssembly bilan ochadi.
function contentSecurityPolicy(nonce: string): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'wasm-unsafe-eval'`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' https: data: blob:",
    "media-src 'self' https:",
    "font-src 'self' data:",
    "connect-src 'self' https://api.saidmurod.com",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

/** Sahifa yoki statik faylni oladi, HTML bo'lsa sarlavhalarni qo'shadi. */
export const onRequest: PagesFunction = async ({ next }) => {
  const response = await next();
  if (!response.headers.get("content-type")?.includes("text/html")) return response;

  const secured = new Response(response.body, response);
  secured.headers.set("Content-Security-Policy", contentSecurityPolicy(crypto.randomUUID()));
  // includeSubDomains yo'q: boshqa subdomenlarning hammasi shu repodan boshqarilmaydi.
  secured.headers.set("Strict-Transport-Security", "max-age=31536000");
  secured.headers.set("X-Frame-Options", "DENY");
  secured.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  secured.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  return secured;
};
