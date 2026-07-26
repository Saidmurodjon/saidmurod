import { Link } from "react-router-dom";
import { useLocale } from "../i18n/LocaleContext";
import { useContactChannels } from "../hooks/useContactChannels";
import { contactIcon } from "../data/contactIcons";

// Shown only while /api/contact-channels hasn't resolved yet.
const FALLBACK_QUICK_CHANNELS = [
  { key: "email", iconKey: "email", href: "mailto:info@saidmurod.com", value: "info@saidmurod.com" },
  { key: "telegram", iconKey: "telegram", href: "https://t.me/saidmurod_hamdam", value: "Telegram" },
  { key: "github", iconKey: "github", href: "https://github.com/Saidmurodjon", value: "GitHub" },
];

export function ContactSection() {
  const { t, locale } = useLocale();
  const { channels, loading: channelsLoading } = useContactChannels();

  // Only fall back once the fetch has actually finished and come back
  // empty — never while still loading, or an unpublished channel would
  // flash back in on every page load (see ContactPage.tsx for the same fix).
  const quickChannels =
    channels && channels.length > 0
      ? channels.slice(0, 3).map((c) => ({ key: String(c.id), iconKey: c.iconKey, href: c.href, value: c.value }))
      : channelsLoading
        ? []
        : FALLBACK_QUICK_CHANNELS;

  return (
    <section id="contact" className="py-14 sm:py-20 md:py-24">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <div className="mb-9">
          <h2 className="text-2xl font-medium sm:text-[2.2rem]">{t("contact.title")}</h2>
        </div>
        <p className="max-w-xl text-[1.05rem] leading-relaxed text-muted">{t("contact.lede")}</p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Link
            to={`/${locale}/contact`}
            className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-[var(--pill-primary-ink)] transition-all duration-[250ms] hover:-translate-y-0.5 hover:scale-[1.02] hover:opacity-90"
          >
            {t("hero.ctaContact")}
          </Link>
          <div className="flex gap-2">
            {quickChannels.map((c) => (
              <a
                key={c.key}
                href={c.href}
                target={c.iconKey === "email" ? undefined : "_blank"}
                rel={c.iconKey === "email" ? undefined : "noreferrer"}
                aria-label={c.value}
                title={c.value}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line-soft text-ink transition-all hover:-translate-y-0.5 hover:border-accent hover:text-accent"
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
