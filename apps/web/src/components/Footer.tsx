import { Link } from "react-router-dom";
import { useLocale } from "../i18n/LocaleContext";
import { ReportMistake } from "./ReportMistake";

// Static on purpose: this is site-wide chrome shown on every single page
// load, and this info (email/phone/socials) changes maybe once a year —
// fetching it from the DB added a network round-trip + loading-state
// flicker to every page for close-to-zero editability benefit. Values below
// mirror the DB's current published state; update both if either changes.
const DIRECT_LINKS = [
  { key: "email", href: "mailto:info@saidmurod.com", value: "info@saidmurod.com" },
  { key: "phone", href: "tel:+998911312071", value: "+998 91 131 20 71" },
];
const SOCIAL_LINKS = [
  { key: "telegram", href: "https://t.me/saidmurod_hamdam", value: "Telegram" },
  { key: "github", href: "https://github.com/Saidmurodjon", value: "GitHub" },
  { key: "linkedin", href: "https://www.linkedin.com/in/saidmurodjon/", value: "LinkedIn" },
];
const RESEARCH_LINKS = [
  { key: "scholar", href: "https://scholar.google.com/citations?user=BaANHkUAAAAJ&hl=en", value: "Google Scholar" },
  { key: "orcid", href: "https://orcid.org/0009-0001-5136-5830", value: "ORCID" },
  { key: "scopus", href: "https://www.scopus.com/authid/detail.uri?authorId=59227849800", value: "Scopus" },
  { key: "wos", href: "https://www.webofscience.com/wos/author/record/QQC-3251-2026", value: "Web of Science" },
];

export function Footer() {
  const { t, linkLocale } = useLocale();

  return (
    <footer className="border-t border-line-soft py-7 sm:py-11">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <div className="flex flex-wrap justify-between gap-6 sm:gap-8">
          <p className="prose-justify max-w-md text-sm leading-relaxed text-muted">{t("footer.bio")}</p>
          <div className="grid w-full grid-cols-2 gap-x-6 gap-y-5 sm:flex sm:w-auto sm:flex-wrap sm:gap-12">
            <div>
              <h4 className="mb-1 text-xs sm:mb-3 font-semibold text-muted">{t("footer.contact")}</h4>
              {DIRECT_LINKS.map((c) => (
                <a key={c.key} href={c.href} className="flex min-h-10 items-center text-sm text-ink sm:mb-2 sm:block sm:min-h-0 no-underline hover:text-accent">
                  {c.value}
                </a>
              ))}
            </div>
            <div>
              <h4 className="mb-1 text-xs sm:mb-3 font-semibold text-muted">{t("footer.social")}</h4>
              {SOCIAL_LINKS.map((c) => (
                <a key={c.key} href={c.href} className="flex min-h-10 items-center text-sm text-ink sm:mb-2 sm:block sm:min-h-0 no-underline hover:text-accent">
                  {c.value}
                </a>
              ))}
            </div>
            <div className="col-span-2 grid grid-cols-2 gap-x-6 sm:block">
              <h4 className="col-span-2 mb-1 text-xs sm:mb-3 font-semibold text-muted">{t("footer.research")}</h4>
              {RESEARCH_LINKS.map((l) => (
                <a key={l.key} href={l.href} className="flex min-h-10 items-center text-sm text-ink sm:mb-2 sm:block sm:min-h-0 no-underline hover:text-accent">
                  {l.value}
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap sm:mt-9 items-center justify-between gap-x-6 gap-y-1 border-t border-line-soft pt-3 text-xs text-muted">
          <div className="leading-relaxed">
            <p>{t("footer.copyright")}</p>
            <p>{t("footer.reuse")}</p>
          </div>
          <ReportMistake />
          <Link to={`/${linkLocale}/privacy`} className="inline-flex min-h-11 items-center hover:text-accent">
            {t("privacy.link")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
