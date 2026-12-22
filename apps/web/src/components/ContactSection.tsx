// Bosh sahifa oxiridagi bog'lanish bo'limi.
import { Link } from "react-router-dom";
import { useLocale } from "../i18n/LocaleContext";
import { contactIcon } from "../data/contactIcons";

// Static on purpose — see Footer.tsx for why (site-wide chrome, rarely
// changes, not worth a network round-trip on every page load).
const QUICK_CHANNELS = [
  { key: "email", iconKey: "email", href: "mailto:info@saidmurod.com", value: "info@saidmurod.com" },
  { key: "phone", iconKey: "phone", href: "tel:+998911312071", value: "+998 91 131 20 71" },
  { key: "telegram", iconKey: "telegram", href: "https://t.me/saidmurod_hamdam", value: "Telegram" },
  { key: "github", iconKey: "github", href: "https://github.com/Saidmurodjon", value: "GitHub" },
];

// Telefonda tugma va kanallar butun kenglikni egallaydi: bosh barmoq bilan bosish oson.
export function ContactSection() {
  const { t, locale } = useLocale();

  return (
    <section id="contact" className="py-7 sm:pb-20 sm:pt-12">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <div className="mb-3 sm:mb-5">
          <h2 className="text-2xl font-medium sm:text-[2.2rem]">{t("contact.title")}</h2>
        </div>
        <p className="prose-justify max-w-xl text-base sm:text-[1.05rem] leading-relaxed text-muted">{t("contact.lede")}</p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <Link
            to={`/${locale}/contact`}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-[var(--pill-primary-ink)] transition-all duration-[250ms] hover:-translate-y-0.5 hover:scale-[1.02] hover:opacity-90"
          >
            {t("hero.ctaContact")}
          </Link>
          <div className="grid grid-cols-4 gap-2 sm:flex">
            {QUICK_CHANNELS.map((c) => (
              <a
                key={c.key}
                href={c.href}
                target={c.href.startsWith("https") ? "_blank" : undefined}
                rel={c.href.startsWith("https") ? "noreferrer" : undefined}
                aria-label={c.value}
                title={c.value}
                className="flex h-11 items-center sm:w-11 justify-center rounded-full border border-line-soft text-ink transition-all hover:-translate-y-0.5 hover:border-accent hover:text-accent"
              >
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] stroke-current fill-none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                  {contactIcon(c.iconKey)}
                </svg>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
