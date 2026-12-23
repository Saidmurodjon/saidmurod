// CV'ni brauzerning PDF oynasisiz, qog'ozdagidek alohida varaqlar qilib ko'rsatadi.
import { useEffect, useRef } from "react";
import { usePdfPages, type PdfPage } from "../hooks/usePdfPages";
import { useLocale } from "../i18n/LocaleContext";
import "../styles/pdf.css";

function Sheet({ page }: { page: PdfPage }) {
  const sheetRef = useRef<HTMLDivElement>(null);

  // Canvas va matn qatlamini pdf.js yasaydi, React ularni faqat joyiga qo'yadi.
  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    sheet.prepend(page.canvas, page.textLayer);
    // pdf.js matn o'lchamini shu o'zgaruvchidan oladi, u ekran kengligiga ergashishi kerak.
    const observer = new ResizeObserver(() => {
      sheet.style.setProperty("--total-scale-factor", String(sheet.clientWidth / page.width));
    });
    observer.observe(sheet);
    return () => {
      observer.disconnect();
      page.canvas.remove();
      page.textLayer.remove();
    };
  }, [page]);

  return (
    <div
      ref={sheetRef}
      className="pdf-sheet relative border border-line-soft bg-white shadow-[var(--shadow)]"
      style={{ aspectRatio: `${page.width} / ${page.height}` }}
    >
      {page.links.map((link, i) => (
        // Ko'rinadigan matn canvas'da, shuning uchun havolaning nomi manzilining o'zi.
        <a key={i} href={link.url} aria-label={link.url} target="_blank" rel="noreferrer" className="absolute z-10" style={link.box} />
      ))}
    </div>
  );
}

/** Tun rejimida ham oq: CV chop etiladigan hujjat, ranglari o'zgartirilmaydi. */
export default function CvDocument({ url }: { url: string }) {
  const { t } = useLocale();
  const { pages, failed } = usePdfPages(url);

  if (failed) return <p className="mt-6 text-muted">{t("cv.failed")}</p>;
  if (!pages) return <CvPlaceholder />;
  return (
    // Telefonda varaq ekran chetigacha yaqinlashadi: A4 matni shusiz ham mayda.
    <section aria-label={t("cv.title")} className="-mx-3 mt-6 flex flex-col gap-4 sm:mx-0 sm:mt-8 sm:gap-8">
      {pages.map((page, i) => (
        <Sheet key={i} page={page} />
      ))}
    </section>
  );
}

function CvPlaceholder() {
  const { t } = useLocale();
  return (
    <div
      role="status"
      aria-label={t("blog.loading")}
      className="mt-6 aspect-[210/297] animate-pulse bg-bg-raised motion-reduce:animate-none sm:mt-8"
    />
  );
}
