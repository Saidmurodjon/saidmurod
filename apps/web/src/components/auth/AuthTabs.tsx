// "Kirish / Ro'yxatdan o'tish" almashtirgichi: ARIA tabs qoidasi bo'yicha Tab
// bitta to'xtash, ichida strelkalar, Home va End bilan yuriladi.
import type { KeyboardEvent } from "react";
import { useLocale } from "../../i18n/LocaleContext";

export type AuthTab = "signin" | "register";
const TABS: AuthTab[] = ["signin", "register"];

export function AuthTabs({ value, onChange }: { value: AuthTab; onChange: (tab: AuthTab) => void }) {
  const { t } = useLocale();

  function handleKeyDown(e: KeyboardEvent) {
    const other = value === "signin" ? "register" : "signin";
    const target = { ArrowLeft: other, ArrowRight: other, Home: "signin", End: "register" }[e.key] as AuthTab | undefined;
    if (!target) return;
    e.preventDefault();
    onChange(target);
    document.getElementById(`auth-tab-${target}`)?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={t("auth.tabs.label")}
      onKeyDown={handleKeyDown}
      className="relative grid grid-cols-2 rounded-full border border-line-soft bg-bg-raised p-1"
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full border border-line bg-bg shadow-[var(--shadow)] transition-transform duration-300 in-data-[theme=dark]:border-accent/45 in-data-[theme=dark]:bg-accent/20 motion-reduce:transition-none ${
          value === "register" ? "translate-x-full" : ""
        }`}
      />
      {TABS.map((tab) => (
        <button
          key={tab}
          id={`auth-tab-${tab}`}
          type="button"
          role="tab"
          aria-selected={value === tab}
          aria-controls="auth-tabpanel"
          tabIndex={value === tab ? 0 : -1}
          onClick={() => onChange(tab)}
          className={`relative min-h-11 cursor-pointer rounded-full px-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent min-[400px]:text-base ${
            value === tab ? "text-ink" : "text-muted hover:text-ink"
          }`}
        >
          {t(`auth.tabs.${tab}`)}
        </button>
      ))}
    </div>
  );
}
