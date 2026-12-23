import { readFile, writeFile } from "node:fs/promises";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// 404.html bo'lsa Pages noma'lum manzilga 200 emas, 404 beradi. Mazmuni index.html'ning
// o'zi (React "Sahifa topilmadi"ni chizadi), faqat indekslanmaydigan va canonical'siz.
// Yo'l nisbiy emas: Vite skript va CSS manzillarini "/" dan yozadi.
function notFoundPage(): Plugin {
  let outDir = "dist";
  return {
    name: "not-found-page",
    apply: "build",
    configResolved(config) {
      outDir = config.build.outDir;
    },
    async closeBundle() {
      const html = await readFile(`${outDir}/index.html`, "utf8");
      const page = html
        .replace('content="index, follow"', 'content="noindex, nofollow"')
        .replace(/\s*<link rel="canonical"[^>]*>/, "");
      await writeFile(`${outDir}/404.html`, page);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), notFoundPage()],
});
