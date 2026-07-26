import { useState, type FormEvent } from "react";
import { PageShell } from "../components/PageShell";
import { useLocale } from "../i18n/LocaleContext";
import { API_BASE_URL } from "../config";
import { useContactChannels } from "../hooks/useContactChannels";
import { contactIcon } from "../data/contactIcons";

type Status = "idle" | "sending" | "success" | "error";

// Shown only while /api/contact-channels hasn't resolved yet (loading, or
// the API isn't seeded) — same fallback pattern as Professions.tsx.
const FALLBACK_CHANNELS = [
  { key: "email", group: "direct" as const, iconKey: "email", value: "info@saidmurod.com", href: "mailto:info@saidmurod.com" },
  { key: "phone", group: "direct" as const, iconKey: "phone", value: "+998 91 131 20 71", href: "tel:+998911312071" },
  { key: "telegram", group: "direct" as const, iconKey: "telegram", value: "@saidmurod_hamdam", href: "https://t.me/saidmurod_hamdam" },
  { key: "github", group: "social" as const, iconKey: "github", value: "GitHub", href: "https://github.com/Saidmurodjon" },
  { key: "linkedin", group: "social" as const, iconKey: "linkedin", value: "LinkedIn", href: "https://www.linkedin.com/in/saidmurodjon/" },
  { key: "instagram", group: "social" as const, iconKey: "instagram", value: "Instagram", href: "https://www.instagram.com/saidmurodjon.khamdamov/" },
];

// Channels the card copies to the clipboard on click instead of navigating
// (email/phone) — everything else (Telegram, social) opens as a link.
const COPYABLE_ICON_KEYS = new Set(["email", "phone"]);

function ChannelIcon({ iconKey, className }: { iconKey: string; className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      {contactIcon(iconKey)}
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 stroke-current fill-none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15V5a2 2 0 012-2h10" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 stroke-current fill-none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

// Compact row: sub-label (direct channels only) + value, with a trailing
// copy/check icon for email+phone or an arrow for everything that links out.
function ChannelRow({
  iconKey,
  sublabel,
  value,
  href,
  copyable,
  copied,
  copiedLabel,
  onCopy,
}: {
  iconKey: string;
  sublabel: string | null;
  value: string;
  href: string;
  copyable: boolean;
  copied: boolean;
  copiedLabel: string;
  onCopy: () => void;
}) {
  const cardClass =
    "group flex w-full items-center gap-2.5 rounded-xl border border-line-soft bg-bg-raised px-3 py-2 text-left no-underline transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:shadow-[var(--shadow)]";

  const body = (
    <>
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-[var(--pill-primary-ink)] transition-transform duration-300 group-hover:scale-110">
        <ChannelIcon iconKey={iconKey} className="h-3.5 w-3.5 stroke-current fill-none" />
      </span>
      <span className="min-w-0 flex-1 leading-tight">
        {sublabel && <span className="block text-[0.65rem] font-medium uppercase tracking-wide text-muted">{sublabel}</span>}
        <span className="block truncate text-[0.83rem] font-medium text-ink">{copied ? copiedLabel : value}</span>
      </span>
      <span className="shrink-0 text-muted transition-colors group-hover:text-accent">
        {copyable ? (
          copied ? (
            <CheckIcon />
          ) : (
            <CopyIcon />
          )
        ) : (
          <span className="inline-block text-sm transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
        )}
      </span>
    </>
  );

  if (copyable) {
    return (
      <button type="button" onClick={onCopy} className={cardClass}>
        {body}
      </button>
    );
  }
  return (
    <a href={href} target="_blank" rel="noreferrer" className={cardClass}>
      {body}
    </a>
  );
}

export function ContactPage() {
  const { t } = useLocale();
  const [status, setStatus] = useState<Status>("idle");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const { channels, loading: channelsLoading } = useContactChannels();

  const sublabelKey: Record<string, string> = {
    email: t("contact.channels.emailLabel"),
    phone: t("contact.channels.phoneLabel"),
    telegram: t("contact.channels.telegramLabel"),
  };

  // Only fall back to the hardcoded list once the fetch has actually
  // finished and come back empty — never while it's still in flight, or a
  // channel the admin just unpublished would flash back in on every load
  // (the fallback doesn't know about draft/published state).
  const displayChannels =
    channels && channels.length > 0
      ? channels.map((c) => ({ key: String(c.id), group: c.group, iconKey: c.iconKey, value: c.value, href: c.href }))
      : channelsLoading
        ? []
        : FALLBACK_CHANNELS;

  const directChannels = displayChannels.filter((c) => c.group === "direct");
  const socialChannels = displayChannels.filter((c) => c.group === "social");

  function copyValue(key: string, value: string) {
    navigator.clipboard.writeText(value).then(() => {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((current) => (current === key ? null : current)), 1600);
    });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    try {
      const res = await fetch(`${API_BASE_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          subject: data.get("subject") || undefined,
          message: data.get("message"),
        }),
      });
      if (!res.ok) throw new Error("request failed");
      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  const fieldClass =
    "w-full rounded-2xl border border-line-soft bg-bg-raised px-4 py-3 text-sm text-ink outline-none transition-all placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20";

  return (
    <PageShell>
      <div className="mx-auto max-w-[980px] px-5 py-16 sm:px-8 sm:py-20">
        <h1 className="text-4xl font-medium tracking-tight text-ink sm:text-5xl">{t("contact.title")}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{t("contact.lede")}</p>

        <div className="mt-9 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_280px]">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input name="name" required placeholder={t("contact.form.name")} className={fieldClass} />
            <input type="email" name="email" required placeholder={t("contact.form.email")} className={fieldClass} />
            <input name="subject" placeholder={t("contact.form.subject")} className={fieldClass} />
            <textarea name="message" required rows={5} placeholder={t("contact.form.message")} className={fieldClass} />

            <button
              type="submit"
              disabled={status === "sending"}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-[var(--pill-primary-ink)] transition-all duration-[250ms] hover:-translate-y-0.5 hover:scale-[1.02] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:scale-100"
            >
              {status === "sending" ? (
                <svg viewBox="0 0 24 24" className="h-4 w-4 animate-spin stroke-current fill-none" strokeWidth={2.5} strokeLinecap="round">
                  <path d="M21 12a9 9 0 11-9-9" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-current fill-none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                </svg>
              )}
              {status === "sending" ? t("contact.form.sending") : t("contact.form.submit")}
            </button>

            {status === "success" && <p className="text-sm text-accent">{t("contact.form.success")}</p>}
            {status === "error" && <p className="text-sm text-[var(--pulse)]">{t("contact.form.error")}</p>}
          </form>

          <div className="flex flex-col gap-5">
            {directChannels.length > 0 && (
              <div>
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{t("footer.contact")}</h2>
                <div className="flex flex-col gap-1.5">
                  {directChannels.map((c) => (
                    <ChannelRow
                      key={c.key}
                      iconKey={c.iconKey}
                      sublabel={sublabelKey[c.iconKey] ?? null}
                      value={c.value}
                      href={c.href}
                      copyable={COPYABLE_ICON_KEYS.has(c.iconKey)}
                      copied={copiedKey === c.key}
                      copiedLabel={t("contact.channels.copied")}
                      onCopy={() => copyValue(c.key, c.value)}
                    />
                  ))}
                </div>
              </div>
            )}

            {socialChannels.length > 0 && (
              <div>
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{t("footer.social")}</h2>
                <div className="flex flex-col gap-1.5">
                  {socialChannels.map((c) => (
                    <ChannelRow
                      key={c.key}
                      iconKey={c.iconKey}
                      sublabel={null}
                      value={c.value}
                      href={c.href}
                      copyable={false}
                      copied={false}
                      copiedLabel=""
                      onCopy={() => {}}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </PageShell>
  );
}
