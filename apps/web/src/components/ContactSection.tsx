import { Link } from "react-router-dom";
import { useLocale } from "../i18n/LocaleContext";

export function ContactSection() {
  const { t, locale } = useLocale();

  return (
    <section id="contact" className="py-14 sm:py-20 md:py-24">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <div className="mb-9">
          <h2 className="text-2xl font-medium sm:text-[2.2rem]">{t("contact.title")}</h2>
        </div>
        <p className="max-w-xl text-[1.05rem] leading-relaxed text-muted">{t("contact.lede")}</p>
        <Link
          to={`/${locale}/contact`}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-[var(--pill-primary-ink)] transition-all duration-[250ms] hover:-translate-y-0.5 hover:scale-[1.02] hover:opacity-90"
        >
          {t("hero.ctaContact")}
        </Link>
      </div>
    </section>
  );
}
