// PDF'ni sahifalarga chizib, ketma-ket qo'yishga tayyor bo'laklarga aylantiradi.
// Faqat lazy komponentdan import qilinadi: pdf.js katta, bosh bundle'ga tushmasin.
import { useEffect, useState } from "react";
// `legacy`: oddiy build eng yangi brauzer imkoniyatlarini talab qiladi, eski telefonlarda ochilmaydi.
import { GlobalWorkerOptions, TextLayer, getDocument, type PDFPageProxy } from "pdfjs-dist/legacy/build/pdf.mjs";
import workerUrl from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url";

GlobalWorkerOptions.workerSrc = workerUrl;

/** Eng keng ko'rinish (900px) uchun ikki baravar piksel: retina ekranda va kattalashtirganda ham tiniq. */
const RENDER_WIDTH = 1800;
/** Kolontitul shu pastki ulushdan qidiriladi. */
const FOOTER_ZONE = 0.08;
/** Varaqlar tutashgan joyda qoldiriladigan oraliq, PDF nuqtasida. */
const JOIN_GAP = 4;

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
  /** Ko'rinadigan qism (yuqoridan, PDF nuqtasida): varaqlar orasidagi bo'sh hoshiyasiz. */
  top: number;
  bottom: number;
}

interface FooterText {
  text: string;
  y: number;
}

// Varaq pastidagi matn, raqamlarsiz: "CV · 1" va "CV · 2" bir xil kolontitul deb tanilsin.
async function readFooter(page: PDFPageProxy): Promise<FooterText | null> {
  const { height } = page.getViewport({ scale: 1 });
  const { items } = await page.getTextContent();
  const low = items.flatMap((item) =>
    "str" in item && item.str.trim() && item.transform[5] < height * FOOTER_ZONE
      ? [{ text: item.str, y: height - item.transform[5] - item.height }]
      : [],
  );
  if (low.length === 0) return null;
  return {
    text: low.map((item) => item.text).join("").replace(/[\d\s]/g, ""),
    y: Math.min(...low.map((item) => item.y)),
  };
}

// Chizilgan birinchi va oxirgi qator (piksel): matn emas, piksel qaraladi, chiziq va rasm ham kesilmasin.
function findInk(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D, limit: number): [number, number] | null {
  const rows = Math.min(canvas.height, Math.floor(limit));
  const { data } = context.getImageData(0, 0, canvas.width, rows);
  const pixels = new Uint32Array(data.buffer);
  const hasInk = (row: number) => {
    const start = row * canvas.width;
    for (let i = start; i < start + canvas.width; i++) if (pixels[i] !== 0xffffffff) return true;
    return false;
  };
  let first = 0;
  while (first < rows && !hasInk(first)) first++;
  if (first === rows) return null;
  let last = rows - 1;
  while (!hasInk(last)) last--;
  return [first, last + 1];
}

async function renderPage(page: PDFPageProxy, footerY: number | null): Promise<PdfPage> {
  const base = page.getViewport({ scale: 1 });
  const scale = RENDER_WIDTH / base.width;
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  const context = canvas.getContext("2d", { willReadFrequently: true });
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

  const ink = findInk(canvas, context, (footerY ?? base.height) * scale);
  return {
    canvas,
    textLayer,
    links,
    width: base.width,
    height: base.height,
    top: ink ? ink[0] / scale : 0,
    bottom: ink ? ink[1] / scale : base.height,
  };
}

async function renderDocument(pages: PDFPageProxy[]): Promise<PdfPage[]> {
  const footers = await Promise.all(pages.map(readFooter));
  // Faqat hamma varaqda takrorlangan matn kolontitul: aks holda CV'ning oxirgi qatori yashirinib qolardi.
  const repeated = pages.length > 1 && footers.every((footer) => footer !== null && footer.text === footers[0]?.text);
  const rendered = await Promise.all(pages.map((page, i) => renderPage(page, repeated ? (footers[i]?.y ?? null) : null)));

  // Birinchi varaq tepasidagi hoshiya qoladi, hujjat oxirida ham shuncha joy beriladi.
  const margin = rendered[0]?.top ?? 0;
  return rendered.map((page, i) => ({
    ...page,
    top: i === 0 ? 0 : Math.max(0, page.top - JOIN_GAP),
    bottom: Math.min(page.height, page.bottom + (i === rendered.length - 1 ? margin : JOIN_GAP)),
  }));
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
    const task = getDocument({ url });
    task.promise
      .then((pdf) => Promise.all(Array.from({ length: pdf.numPages }, (_, i) => pdf.getPage(i + 1))))
      .then(renderDocument)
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
