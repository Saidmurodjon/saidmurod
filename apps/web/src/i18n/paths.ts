import type { Locale } from "@saidmurod/shared";

export const LOCALES: Locale[] = ["uz", "en", "ru"];

export function isLocale(value: string | undefined): value is Locale {
  return value === "uz" || value === "en" || value === "ru";
}

export function withLocale(locale: Locale, path: string): string {
  const clean = path.startsWith("/") ? path.slice(1) : path;
  return `/${locale}${clean ? `/${clean}` : ""}`;
}

// Swaps the :locale segment of a pathname like "/en/portfolio" -> "/uz/portfolio".
export function replaceLocaleInPath(pathname: string, nextLocale: Locale): string {
  const segments = pathname.split("/");
  if (segments.length > 1 && isLocale(segments[1])) {
    segments[1] = nextLocale;
    return segments.join("/") || `/${nextLocale}`;
  }
  return `/${nextLocale}`;
}
