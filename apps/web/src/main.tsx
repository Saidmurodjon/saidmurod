import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/globals.css";
import App from "./App.tsx";

// index.html'dagi (yoki Pages Function qo'ygan) SEO teglari JS ishlatmaydigan
// botlar uchun. React 19 o'z teglarini <head>ga QO'SHADI, borini almashtirmaydi:
// o'chirilmasa har sahifada ikkita canonical/title qoladi va birinchisi doim /en.
// Admin sahifalari Seo ishlatmaydi, ularda statik sarlavha qolsin.
if (!window.location.pathname.startsWith("/admin")) {
  document.head
    .querySelectorAll(
      'title, meta[name="description"], meta[name="robots"], meta[property^="og:"], meta[name^="twitter:"], link[rel="canonical"], link[rel="alternate"][hreflang]',
    )
    .forEach((el) => el.remove());
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
