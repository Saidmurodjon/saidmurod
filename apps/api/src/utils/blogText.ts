// Pure text helpers for blog posts, shared by blog.service.ts and the one-off
// import from the old blog, so both produce identical slugs and excerpts.

// Uzbek-aware slug: apostrophes are dropped rather than turned into hyphens
// ("qo'ldan" → "qoldan"), and ö/ğ/ş/ç follow the official Latin spelling.
// Ported from the old blog so existing URLs keep the same shape.
export function buildSlug(title: string) {
  const slug = title
    .trim()
    .toLowerCase()
    .replace(/['\u2018\u2019\u02bb\u02bc`]/g, "")
    .replace(/ö/g, "o")
    .replace(/ğ/g, "g")
    .replace(/ş/g, "sh")
    .replace(/ç/g, "ch")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || "post";
}

// Plain-text summary for lists and link previews. NOT a security measure:
// the result is always output as escaped text, never as HTML.
export function toExcerpt(html: string, maxLength = 160) {
  const text = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > maxLength ? `${text.slice(0, maxLength).trimEnd()}…` : text;
}
