import { useState, type FormEvent } from "react";
import { PageShell } from "../components/PageShell";
import { useLocale } from "../i18n/LocaleContext";
import { API_BASE_URL } from "../config";
import { contactIcon } from "../data/contactIcons";

type Status = "idle" | "sending" | "success" | "error";

// Same contact details as Footer.tsx — proper nouns/identifiers, not
// localized (same convention as research profile links).
const SOCIAL_CHANNELS = [
  { key: "github", label: "GitHub", href: "https://github.com/Saidmurodjon" },
  { key: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/saidmurodjon/" },
  { key: "instagram", label: "Instagram", href: "https://www.instagram.com/saidmurodjon.khamdamov/" },
];

function ChannelIcon({ iconKey, className }: { iconKey: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className ?? "h-[18px] w-[18px] stroke-current fill-none"} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      {contactIcon(iconKey)}
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-current fill-none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15V5a2 2 0 012-2h10" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-current fill-none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

// One row in the "direct contact" card list — either copies its value to
// the clipboard (email/phone) or opens an external link (Telegram).
function ChannelCard({
  iconKey,
  sublabel,
  value,
  action,
}: {
  iconKey: string;
  sublabel: string;
  value: string;
  action: { type: "copy"; onCopy: () => void; copied: boolean; copiedLabel: string } | { type: "link"; href: string };
}) {
  const cardClass =
    "group flex w-full items-center gap-3 rounded-2xl border border-line-soft bg-bg-raised p-3.5 text-left no-underline transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:shadow-[var(--shadow)]";

  const body = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-[var(--pill-primary-ink)] transition-transform duration-300 group-hover:scale-110">
        <ChannelIcon iconKey={iconKey} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[0.7rem] font-medium uppercase tracking-wide text-muted">{sublabel}</span>
        <span className="block truncate text-sm font-semibold text-ink">
          {action.type === "copy" && action.copied ? action.copiedLabel : value}
        </span>
      </span>
      <span className="shrink-0 text-muted transition-colors group-hover:text-accent">
        {action.type === "copy" ? (
          action.copied ? (
            <CheckIcon />
          ) : (
            <CopyIcon />
          )
        ) : (
          <span className="inline-block transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
        )}
      </span>
    </>
  );

  if (action.type === "link") {
    return (
      <a href={action.href} target="_blank" rel="noreferrer" className={cardClass}>
        {body}
      </a>
    );
  }
  return (
    <button type="button" onClick={action.onCopy} className={cardClass}>
      {body}
    </button>
  );
}

export function ContactPage() {
  const { t } = useLocale();
  const [status, setStatus] = useState<Status>("idle");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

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

        <div className="mt-9 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_320px]">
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

          <div className="flex flex-col gap-6">
            <div>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{t("footer.contact")}</h2>
              <div className="flex flex-col gap-2.5">
                <ChannelCard
                  iconKey="email"
                  sublabel={t("contact.channels.emailLabel")}
                  value="info@saidmurod.com"
                  action={{
                    type: "copy",
                    onCopy: () => copyValue("email", "info@saidmurod.com"),
                    copied: copiedKey === "email",
                    copiedLabel: t("contact.channels.copied"),
                  }}
                />
                <ChannelCard
                  iconKey="phone"
                  sublabel={t("contact.channels.phoneLabel")}
                  value="+998 91 131 20 71"
                  action={{
                    type: "copy",
                    onCopy: () => copyValue("phone", "+998911312071"),
                    copied: copiedKey === "phone",
                    copiedLabel: t("contact.channels.copied"),
                  }}
                />
                <ChannelCard
                  iconKey="telegram"
                  sublabel={t("contact.channels.telegramLabel")}
                  value="@saidmurod_hamdam"
                  action={{ type: "link", href: "https://t.me/saidmurod_hamdam" }}
                />
              </div>
            </div>

            <div>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{t("footer.social")}</h2>
              <div className="flex flex-col gap-2.5">
                {SOCIAL_CHANNELS.map((c) => (
                  <a
                    key={c.key}
                    href={c.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center gap-3 rounded-2xl border border-line-soft bg-bg-raised p-3 no-underline transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:shadow-[var(--shadow)]"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-bg text-ink transition-colors group-hover:text-accent">
                      <ChannelIcon iconKey={c.key} className="h-4 w-4 stroke-current fill-none" />
                    </span>
                    <span className="flex-1 text-sm font-medium text-ink">{c.label}</span>
                    <span className="shrink-0 text-muted transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent">
                      ↗
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
