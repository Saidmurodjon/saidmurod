// CV sahifasini uchala tilda public/cv/ ga PDF qilib chop etadi: `bun run cv:pdf`.
// Matn yoki dizayn o'zgarganda qo'lda ishga tushiriladi va fayllar commit qilinadi;
// deploy paytida Cloudflare'da brauzer yo'q. O'rnatilgan Chrome'ning o'zi
// boshqariladi, shu sabab puppeteer/playwright kabi paket qo'shilmagan.
import { execFile } from "node:child_process";
import { existsSync, globSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { build, preview } from "vite";
import { cvPdfPath } from "../src/components/cv/cvData.ts";

const run = promisify(execFile);
const webRoot = join(import.meta.dirname, "..");
const LOCALES = ["uz", "en", "ru"] as const;
const MAX_PAGES = 2;

/** CHROME_PATH, keyin tizimdagi Chrome, keyin Playwright yuklab qo'ygan Chromium. */
function findBrowser(): string {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    ...globSync(
      join(homedir(), "Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-*/chrome-headless-shell"),
    ),
  ];
  const found = candidates.find((path) => path && existsSync(path));
  if (!found) throw new Error("Chrome topilmadi. CHROME_PATH orqali yo'lini bering.");
  return found;
}

/** Bo'sh yoki noto'g'ri tildagi sahifa jimgina commit bo'lib ketmasligi uchun. Sahifalar sonini qaytaradi. */
function checkPdf(file: string, locale: string): number {
  const raw = readFileSync(file, "latin1");
  const pages = raw.match(/\/Type\s*\/Page\b/g)?.length ?? 0;
  if (pages < 1 || pages > MAX_PAGES) throw new Error(`${file}: ${pages} sahifa (1-${MAX_PAGES} kutilgan)`);
  if (!raw.includes(`/Lang (${locale})`)) throw new Error(`${file}: hujjat tili ${locale} emas`);
  return pages;
}

const browser = findBrowser();
const temp = mkdtempSync(join(tmpdir(), "cv-pdf-"));
const outDir = join(temp, "dist");
mkdirSync(join(webRoot, "public/cv"), { recursive: true });

try {
  // Alohida vaqtinchalik build: dev server'ga bog'lanmaydi va dist/ ga tegmaydi.
  await build({ root: webRoot, logLevel: "warn", build: { outDir, emptyOutDir: true } });
  const server = await preview({
    root: webRoot,
    logLevel: "warn",
    build: { outDir },
    preview: { host: "127.0.0.1", port: 4390 },
  });
  try {
    const origin = server.resolvedUrls?.local[0];
    if (!origin) throw new Error("Preview server manzili aniqlanmadi");

    for (const locale of LOCALES) {
      const file = join(webRoot, "public", cvPdfPath(locale));
      rmSync(file, { force: true });
      await run(
        browser,
        [
          "--headless",
          "--no-first-run",
          `--user-data-dir=${join(temp, `profile-${locale}`)}`,
          // Tashqi so'rovlar yopiq: natija faqat repodagi manbaga bog'liq bo'lsin.
          "--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1",
          "--virtual-time-budget=5000",
          "--no-pdf-header-footer",
          "--export-tagged-pdf",
          `--print-to-pdf=${file}`,
          `${origin}${locale}/cv`,
        ],
        { timeout: 60_000 },
      );
      console.log(`${file}: ${checkPdf(file, locale)} sahifa`);
    }
  } finally {
    await server.close();
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
