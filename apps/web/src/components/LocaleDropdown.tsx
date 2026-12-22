import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { Locale } from "@saidmurod/shared";
import { useLocale } from "../i18n/LocaleContext";
import { replaceLocaleInPath } from "../i18n/paths";

const OPTIONS: { value: Locale; label: string }[] = [
  { value: "uz", label: "O'zbek" },
  { value: "en", label: "English" },
  { value: "ru", label: "Русский" },
];

// `align` ro'yxat qaysi chetdan ochilishini belgilaydi: yon menyuda tugma chapda
// turadi, o'ngdan ochilsa ro'yxat panel tashqarisiga chiqib ketardi.
export function LocaleDropdown({ align = "right" }: { align?: "left" | "right" }) {
  const { locale, setLocale } = useLocale();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const routerLocation = useLocation();

  function selectLocale(next: Locale) {
    setLocale(next);
    navigate(replaceLocaleInPath(routerLocation.pathname, next));
    setOpen(false);
  }

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div ref={rootRef} className="relative text-sm">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="relative flex items-center gap-1.5 rounded-full px-3 py-1.5 after:absolute after:-inset-y-1.5 after:inset-x-0 font-medium text-ink transition-colors hover:bg-bg-raised"
      >
        <span>{locale.toUpperCase()}</span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`h-3 w-3 stroke-muted transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      <ul
        role="listbox"
        className={`absolute z-10 top-[calc(100%+8px)] min-w-36 ${align === "left" ? "left-0 origin-top-left" : "right-0 origin-top-right"} rounded-2xl bg-bg-raised p-1.5 shadow-[var(--shadow)] transition-all duration-200 ${
          open ? "visible scale-100 opacity-100" : "invisible scale-95 opacity-0"
        }`}
      >
        {OPTIONS.map((opt) => (
          <li
            key={opt.value}
            role="option"
            aria-selected={opt.value === locale}
            onClick={() => selectLocale(opt.value)}
            className={`cursor-pointer rounded-lg px-2.5 py-2 font-medium transition-colors ${
              opt.value === locale ? "bg-[var(--pill-secondary-bg)] text-accent" : "text-muted hover:bg-bg hover:text-ink"
            }`}
          >
            {opt.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
