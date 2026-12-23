// CV'ni brauzerning PDF oynasisiz, bitta yaxlit varaq qilib ko'rsatadi.
import { useEffect, useRef } from "react";
import { usePdfPages, type PdfPage } from "../hooks/usePdfPages";
import { useLocale } from "../i18n/LocaleContext";
import "../styles/pdf.css";

function PageSlice({ page }: { page: PdfPage }) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const visible = page.bottom - page.top;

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
    <div className="relative overflow-hidden" style={{ aspectRatio: `${page.width} / ${visible}` }}>
      <div
        ref={sheetRef}
        className="pdf-sheet absolute inset-x-0"
        style={{ aspectRatio: `${page.width} / ${page.height}`, top: `${(-page.top / visible) * 100}%` }}
      >
        {page.links.map((link, i) => (
          // Ko'rinadigan matn canvas'da, shuning uchun havolaning nomi manzilining o'zi.
          <a key={i} href={link.url} aria-label={link.url} target="_blank" rel="noreferrer" className="absolute z-10" style={link.box} />
        ))}
      </div>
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
    <section
      aria-label={t("cv.title")}
      className="-mx-5 mt-6 overflow-hidden border-y border-line-soft bg-white sm:mx-0 sm:mt-8 sm:rounded-2xl sm:border-x"
    >
      {pages.map((page, i) => (
        <PageSlice key={i} page={page} />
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
      className="mt-6 aspect-[1/2] animate-pulse rounded-2xl bg-bg-raised motion-reduce:animate-none sm:mt-8"
    />
  );
}
