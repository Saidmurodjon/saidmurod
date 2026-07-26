import { useLocale } from "../i18n/LocaleContext";

export function Footer() {
  const { t } = useLocale();

  return (
    <footer className="border-t border-line-soft py-11">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <div className="flex flex-wrap justify-between gap-8">
          <p className="max-w-md text-sm leading-relaxed text-muted">{t("footer.bio")}</p>
          <div className="flex flex-wrap gap-12">
            <div>
              <h4 className="mb-3 text-xs font-semibold text-muted">{t("footer.contact")}</h4>
              <a href="mailto:info@saidmurod.com" className="mb-2 block text-sm text-ink no-underline hover:text-accent">
                info@saidmurod.com
              </a>
              <a href="tel:+998911312071" className="mb-2 block text-sm text-ink no-underline hover:text-accent">
                +998 91 131 20 71
              </a>
              <a href="https://t.me/saidmurod_hamdam" className="mb-2 block text-sm text-ink no-underline hover:text-accent">
                Telegram
              </a>
            </div>
            <div>
              <h4 className="mb-3 text-xs font-semibold text-muted">{t("footer.social")}</h4>
              <a href="https://github.com/Saidmurodjon" className="mb-2 block text-sm text-ink no-underline hover:text-accent">
                GitHub
              </a>
              <a href="https://www.linkedin.com/in/saidmurodjon/" className="mb-2 block text-sm text-ink no-underline hover:text-accent">
                LinkedIn
              </a>
              <a
                href="https://www.instagram.com/saidmurodjon.khamdamov/"
                className="mb-2 block text-sm text-ink no-underline hover:text-accent"
              >
                Instagram
              </a>
            </div>
            <div>
              <h4 className="mb-3 text-xs font-semibold text-muted">{t("footer.research")}</h4>
              <a
                href="https://scholar.google.com/citations?user=BaANHkUAAAAJ&hl=en"
                className="mb-2 block text-sm text-ink no-underline hover:text-accent"
              >
                Google Scholar
              </a>
              <a href="https://orcid.org/0009-0001-5136-5830" className="mb-2 block text-sm text-ink no-underline hover:text-accent">
                ORCID
              </a>
              <a
                href="https://www.scopus.com/authid/detail.uri?authorId=59227849800"
                className="mb-2 block text-sm text-ink no-underline hover:text-accent"
              >
                Scopus
              </a>
            </div>
          </div>
        </div>
        <p className="mt-9 border-t border-line-soft pt-5 text-xs text-muted">{t("footer.copyright")}</p>
      </div>
    </footer>
  );
}
