// PDF'ning har bir varag'ini sahifaga qo'yishga tayyor qilib chizadi.
// Faqat lazy komponentdan import qilinadi: pdf.js katta, bosh bundle'ga tushmasin.
import { useEffect, useState } from "react";
// `legacy`: oddiy build eng yangi brauzer imkoniyatlarini talab qiladi, eski telefonlarda ochilmaydi.
import { GlobalWorkerOptions, TextLayer, getDocument, type PDFPageProxy } from "pdfjs-dist/legacy/build/pdf.mjs";
import workerUrl from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url";

GlobalWorkerOptions.workerSrc = workerUrl;

/** Eng keng ko'rinish (900px) uchun ikki baravar piksel: retina ekranda va kattalashtirganda ham tiniq. */
const RENDER_WIDTH = 1800;

export interface PdfLink {
  url: string;
  /** Varaqqa nisbatan foizda: ekran kengligi o'zgarsa qayta hisoblanmaydi. */
  box: { left: string; top: string; width: string; height: string };
}

export interface PdfPage {
  canvas: HTMLCanvasElement;
  textLayer: HTMLDivElement;
  links: PdfLink[];
  width: number;
  height: number;
}

async function renderPage(page: PDFPageProxy): Promise<PdfPage> {
  const base = page.getViewport({ scale: 1 });
  const scale = RENDER_WIDTH / base.width;
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas is not available");
  await page.render({ canvas, canvasContext: context, viewport, background: "#ffffff" }).promise;

  // Matn qatlami ko'rinmaydi: belgilab nusxalash, Ctrl+F va ekran o'qigichlar uchun.
  const textLayer = document.createElement("div");
  textLayer.className = "pdf-text";
  await new TextLayer({ textContentSource: page.streamTextContent(), container: textLayer, viewport: base }).render();

  const links = (await page.getAnnotations()).flatMap((annotation): PdfLink[] => {
    if (annotation.subtype !== "Link" || typeof annotation.url !== "string") return [];
    const [left, bottom, right, top] = annotation.rect;
    const [x1, y1] = base.convertToViewportPoint(left, bottom);
    const [x2, y2] = base.convertToViewportPoint(right, top);
    const percent = (value: number, total: number) => `${(value / total) * 100}%`;
    return [
      {
        url: annotation.url,
        box: {
          left: percent(Math.min(x1, x2), base.width),
          top: percent(Math.min(y1, y2), base.height),
          width: percent(Math.abs(x2 - x1), base.width),
          height: percent(Math.abs(y2 - y1), base.height),
        },
      },
    ];
  });

  return { canvas, textLayer, links, width: base.width, height: base.height };
}

/** `pages`: null - chizilyapti. Hamma varaq birga beriladi, sahifa bo'lak-bo'lak o'sib sakramasin. */
export function usePdfPages(url: string) {
  const [result, setResult] = useState<{ url: string; pages: PdfPage[] | null; failed: boolean }>({
    url,
    pages: null,
    failed: false,
  });

  useEffect(() => {
    let cancelled = false;
    const task = getDocument({ url, withCredentials: true });
    task.promise
      .then((pdf) => Promise.all(Array.from({ length: pdf.numPages }, (_, i) => pdf.getPage(i + 1))))
      .then((pages) => Promise.all(pages.map(renderPage)))
      .then((pages) => {
        if (!cancelled) setResult({ url, pages, failed: false });
      })
      .catch(() => {
        if (!cancelled) setResult({ url, pages: null, failed: true });
      });
    return () => {
      cancelled = true;
      void task.destroy();
    };
  }, [url]);

  return result.url === url ? result : { url, pages: null, failed: false };
}
