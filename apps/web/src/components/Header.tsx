import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useLocale } from "../i18n/LocaleContext";
import { LocaleDropdown } from "./LocaleDropdown";
import { ThemeToggle } from "./ThemeToggle";
import { HeaderAccountLink } from "./auth/HeaderAccountLink";

export function Header() {
  const { t, linkLocale } = useLocale();
  const base = `/${linkLocale}`;
  const routerLocation = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Nav links open/close on the mobile menu depend on the current route,
  // so any navigation must close the panel — otherwise it stays open over the new page.
  useEffect(() => {
    setMenuOpen(false);
  }, [routerLocation.pathname]);

  const navLinks = [
    { to: base, label: t("nav.home") },
    { to: `${base}#professions`, label: t("nav.professions") },
    { to: `${base}/about`, label: t("nav.about") },
    { to: `${base}/research`, label: t("nav.research") },
    { to: `${base}/cv`, label: t("nav.cv") },
    { to: `${base}/contact`, label: t("nav.contact") },
    { to: "/blog", label: t("nav.blog") },
  ];

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line-soft bg-bg/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-6 px-5 py-4 sm:px-8">
          <Link to={base} className="whitespace-nowrap text-base font-semibold text-ink no-underline">
            Saidmurod Hamdam
          </Link>
          {/* xl gacha menyu yig'iladi: ruscha 7 ta havola torroq ekranga bir qatorda sig'maydi. */}
          <nav className="hidden items-center gap-6 whitespace-nowrap xl:flex">
            {navLinks.map((link) => (
              <Link key={link.to} to={link.to} className="text-sm font-medium text-muted hover:text-ink">
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2.5 xl:flex">
              <LocaleDropdown />
              <ThemeToggle />
            </div>
            {/* Telefonda joy yo'q: kirish havolasi yon menyuda turadi. */}
            <div className="hidden sm:block">
              <HeaderAccountLink variant="bar" />
            </div>
            <button
              type="button"
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className="flex h-8 w-8 items-center justify-center border-none bg-transparent p-0 xl:hidden"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5 stroke-ink"
              >
                {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </div>
      </header>
      {/*
        Rendered as siblings of <header>, not inside it: the header's `backdrop-blur-md`
        establishes a containing block for fixed descendants, which would otherwise trap
        this drawer inside the header's own box instead of the full viewport.
      */}
      <div
        aria-hidden="true"
        onClick={() => setMenuOpen(false)}
        className={`fixed inset-0 z-30 bg-black/40 transition-opacity duration-300 xl:hidden ${
          menuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      {/*
        The header button above handles the closed state. This one only exists for the open
        state — it rides the drawer's left edge and shares its bg with no border/shadow, so it
        reads as a handle grown out of the panel's top corner rather than a floating icon.
        Kept mounted (not conditionally rendered) so the slide-in transition has something to
        animate from; opacity/pointer-events gate its visibility instead.
      */}
      <button
        type="button"
        aria-label="Close menu"
        tabIndex={menuOpen ? 0 : -1}
        onClick={() => setMenuOpen(false)}
        style={{ right: menuOpen ? "min(80vw, 18rem)" : "0px" }}
        className={`fixed top-7 z-50 flex h-10 w-6 -translate-y-1/2 items-center justify-center rounded-l-lg bg-bg transition-[right,opacity] duration-300 xl:hidden ${
          menuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-3.5 w-3.5 stroke-ink"
        >
          <path d="M9 6l6 6-6 6" />
        </svg>
      </button>
      <nav
        className={`fixed inset-y-0 right-0 z-40 flex w-72 max-w-[80%] flex-col gap-1 bg-bg px-5 py-4 shadow-[var(--shadow)] transition-transform duration-300 xl:hidden ${
          menuOpen ? "translate-x-0" : "pointer-events-none translate-x-full"
        }`}
      >
        <div className="mb-2 flex items-center gap-2.5 border-b border-line-soft pb-3">
          <LocaleDropdown />
          <ThemeToggle />
        </div>
        <HeaderAccountLink variant="drawer" />
        {navLinks.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="rounded-lg px-2 py-2.5 text-sm font-medium text-muted hover:bg-bg-raised hover:text-ink"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
