import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Locale } from "@saidmurod/shared";
import { isLocale } from "./paths";
import en from "./en.json";
import uz from "./uz.json";
import ru from "./ru.json";

const dictionaries: Record<Locale, typeof en> = { en, uz, ru };

const STORAGE_KEY = "saidmurod:locale";
const DEFAULT_LOCALE: Locale = "en";

/** Tashrifchining tili: saqlangan tanlov, bo'lmasa brauzer tillaridan sayt bilgan birinchisi. */
export function preferredLocale(): Locale {
  const stored = window.localStorage.getItem(STORAGE_KEY) ?? undefined;
  if (isLocale(stored)) return stored;
  return navigator.languages.map((tag) => tag.slice(0, 2).toLowerCase()).find(isLocale) ?? DEFAULT_LOCALE;
}

function translate(locale: Locale, key: string): string {
  const found = readValue(dictionaries[locale], key);
  return typeof found === "string" ? found : key;
}

function readValue(dict: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((node, key) => {
    if (node && typeof node === "object" && key in node) {
      return (node as Record<string, unknown>)[key];
    }
    return undefined;
  }, dict);
}

interface LocaleContextValue {
  locale: Locale;
  /** Ichki havolalar uchun til: odatda `locale`, majburiy tilli sahifada esa tashrifchining saqlangan tili. */
  linkLocale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    if (typeof window === "undefined") return DEFAULT_LOCALE;
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === "uz" || stored === "en" || stored === "ru" ? stored : DEFAULT_LOCALE;
  });

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  };

  const value = useMemo<LocaleContextValue>(() => {
    return { locale, linkLocale: locale, setLocale, t: (key: string) => translate(locale, key) };
  }, [locale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

// Blog faqat o'zbekcha, lekin tashrifchi tanlagan til localStorage'da
// o'zgarmasligi kerak: shuning uchun holatni almashtirmaymiz, faqat ko'rinadigan
// tilni ichki kontekstda bosib yozamiz. `setLocale` ota-provayderniki bo'lib
// qoladi (dropdown orqali ongli tanlov saqlanadi), havolalar esa saqlangan
// tilga olib boradi, aks holda menyudan o'tish tilni jimgina almashtirardi.
export function ForcedLocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const parent = useLocale();

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value: LocaleContextValue = {
    locale,
    linkLocale: parent.linkLocale,
    setLocale: parent.setLocale,
    t: (key) => translate(locale, key),
  };

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used within a LocaleProvider");
  return ctx;
}
