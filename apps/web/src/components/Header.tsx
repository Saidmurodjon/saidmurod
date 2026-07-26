import { Link } from "react-router-dom";
import { useLocale } from "../i18n/LocaleContext";
import { LocaleDropdown } from "./LocaleDropdown";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  const { t, locale } = useLocale();
  const base = `/${locale}`;

  return (
    <header className="sticky top-0 z-20 border-b border-line-soft bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-6 px-5 py-4 sm:px-8">
        <Link to={base} className="text-base font-semibold text-ink no-underline">
          Saidmurod Hamdam
        </Link>
        <nav className="hidden items-center gap-8 sm:flex">
          <Link to={base} className="text-sm font-medium text-muted hover:text-ink">
            {t("nav.home")}
          </Link>
          <Link to={`${base}#professions`} className="text-sm font-medium text-muted hover:text-ink">
            {t("nav.professions")}
          </Link>
          <Link to={`${base}/portfolio`} className="text-sm font-medium text-muted hover:text-ink">
            {t("nav.portfolio")}
          </Link>
          <Link to={`${base}/research`} className="text-sm font-medium text-muted hover:text-ink">
            {t("nav.research")}
          </Link>
          <Link to={`${base}/contact`} className="text-sm font-medium text-muted hover:text-ink">
            {t("nav.contact")}
          </Link>
          <a href="https://blog.saidmurod.com" target="_blank" rel="noreferrer" className="text-sm font-medium text-muted">
            {t("nav.blog")} ↗
          </a>
        </nav>
        <div className="flex items-center gap-2.5">
          <LocaleDropdown />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
