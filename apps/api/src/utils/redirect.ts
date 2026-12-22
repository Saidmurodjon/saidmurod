// Keeps `?next=` from turning sign-in into an open redirect.

// Accepts only a path on our own site. Control characters are refused because
// browsers drop them while parsing, which turns "/\t/evil.com" into
// "//evil.com"; backslashes because browsers treat them as slashes.
export function safeNext(next: string | null | undefined, fallback: string): string {
  if (!next || next.length > 512 || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return fallback;
  }
  for (let i = 0; i < next.length; i++) {
    const code = next.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) return fallback;
  }
  const base = "https://base.invalid";
  try {
    const url = new URL(next, base);
    // "/.//evil.com" stays on our origin but normalises to "//evil.com".
    if (url.origin !== base || url.pathname.startsWith("//")) return fallback;
  } catch {
    return fallback;
  }
  return next;
}
