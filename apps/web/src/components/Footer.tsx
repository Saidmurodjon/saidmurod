import { useLocale } from "../i18n/LocaleContext";
import { useContactChannels } from "../hooks/useContactChannels";
import { useProfileLinks } from "../hooks/useProfileLinks";

// Shown only while /api/contact-channels or /api/research-links hasn't
// resolved yet.
const FALLBACK_DIRECT = [
  { key: "email", href: "mailto:info@saidmurod.com", value: "info@saidmurod.com" },
  { key: "phone", href: "tel:+998911312071", value: "+998 91 131 20 71" },
  { key: "telegram", href: "https://t.me/saidmurod_hamdam", value: "Telegram" },
];
const FALLBACK_SOCIAL = [
  { key: "github", href: "https://github.com/Saidmurodjon", value: "GitHub" },
  { key: "linkedin", href: "https://www.linkedin.com/in/saidmurodjon/", value: "LinkedIn" },
  { key: "instagram", href: "https://www.instagram.com/saidmurodjon.khamdamov/", value: "Instagram" },
];
const FALLBACK_RESEARCH = [
  { key: "scholar", href: "https://scholar.google.com/citations?user=BaANHkUAAAAJ&hl=en", value: "Google Scholar" },
  { key: "orcid", href: "https://orcid.org/0009-0001-5136-5830", value: "ORCID" },
  { key: "scopus", href: "https://www.scopus.com/authid/detail.uri?authorId=59227849800", value: "Scopus" },
];

export function Footer() {
  const { t } = useLocale();
  const { channels, loading: channelsLoading } = useContactChannels();
  const { links, loading: linksLoading } = useProfileLinks();

  // Same loading-gated fallback as directLinks/socialLinks below — never
  // fall back while the fetch is still in flight, or an unpublished
  // profile link would flash back in on every page load.
  const researchLinks =
    links && links.length > 0
      ? links.map((l) => ({ key: String(l.id), href: l.href, value: l.label }))
      : linksLoading
        ? []
        : FALLBACK_RESEARCH;

  // Only fall back once the fetch has actually finished and come back
  // empty — never while still loading, or an unpublished channel would
  // flash back in on every page load (the footer renders on every page,
  // so this was the most visible spot for that bug).
  const directLinks =
    channels && channels.length > 0
      ? channels.filter((c) => c.group === "direct").map((c) => ({ key: String(c.id), href: c.href, value: c.value }))
      : channelsLoading
        ? []
        : FALLBACK_DIRECT;
  const socialLinks =
    channels && channels.length > 0
      ? channels.filter((c) => c.group === "social").map((c) => ({ key: String(c.id), href: c.href, value: c.value }))
      : channelsLoading
        ? []
        : FALLBACK_SOCIAL;

  return (
    <footer className="border-t border-line-soft py-11">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <div className="flex flex-wrap justify-between gap-8">
          <p className="max-w-md text-sm leading-relaxed text-muted">{t("footer.bio")}</p>
          <div className="flex flex-wrap gap-12">
            <div>
              <h4 className="mb-3 text-xs font-semibold text-muted">{t("footer.contact")}</h4>
              {directLinks.map((c) => (
                <a key={c.key} href={c.href} className="mb-2 block text-sm text-ink no-underline hover:text-accent">
                  {c.value}
                </a>
              ))}
            </div>
            <div>
              <h4 className="mb-3 text-xs font-semibold text-muted">{t("footer.social")}</h4>
              {socialLinks.map((c) => (
                <a key={c.key} href={c.href} className="mb-2 block text-sm text-ink no-underline hover:text-accent">
                  {c.value}
                </a>
              ))}
            </div>
            <div>
              <h4 className="mb-3 text-xs font-semibold text-muted">{t("footer.research")}</h4>
              {researchLinks.map((l) => (
                <a key={l.key} href={l.href} className="mb-2 block text-sm text-ink no-underline hover:text-accent">
                  {l.value}
                </a>
              ))}
            </div>
          </div>
        </div>
        <p className="mt-9 border-t border-line-soft pt-5 text-xs text-muted">{t("footer.copyright")}</p>
      </div>
    </footer>
  );
}
