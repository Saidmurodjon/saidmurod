// Muharrirdan kelgan post HTML'ini ko'rsatishdan oldin tozalash (XSS'dan himoya).
import DOMPurify from "dompurify";

const CONFIG = {
  ALLOWED_TAGS: ["p", "br", "strong", "em", "u", "s", "h1", "h2", "h3", "h4", "h5", "h6",
    "ul", "ol", "li", "blockquote", "pre", "code", "a", "img", "video", "source", "figure", "figcaption",
    "table", "thead", "tbody", "tr", "th", "td", "hr", "div", "span"],
  ALLOWED_ATTR: ["href", "src", "alt", "title", "class", "target", "rel", "width", "height",
    "poster", "controls", "playsinline", "preload", "muted", "loop", "type", "loading"],
  FORCE_BODY: true,
};

// Eski yozuvlardagi bo'sh `<p><br></p>` katta bo'shliq qoldiradi. CSS bilan
// yashirib bo'lmaydi (`:only-child` matn tugunlarini hisobga olmaydi va
// "matn<br>" abzatsini ham yo'qotardi), shuning uchun shu yerda o'chiriladi.
const EMPTY_PARAGRAPH = /<p[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/g;

// Yangi oynada ochiladigan havola ochuvchi sahifaga kira olmasin; rasmlar esa
// ekranga yaqinlashganda yuklansin.
export function sanitizeContent(html: string): string {
  const fragment = DOMPurify.sanitize(html, { ...CONFIG, RETURN_DOM: true }) as HTMLElement;
  fragment.querySelectorAll("a[target]").forEach((a) => a.setAttribute("rel", "noopener noreferrer"));
  fragment.querySelectorAll("img").forEach((img) => img.setAttribute("loading", "lazy"));
  return fragment.innerHTML.replace(EMPTY_PARAGRAPH, "");
}
