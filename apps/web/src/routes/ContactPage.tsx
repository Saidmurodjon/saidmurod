import { useState, type FormEvent } from "react";
import { PageShell } from "../components/PageShell";
import { useLocale } from "../i18n/LocaleContext";
import { API_BASE_URL } from "../config";
import { contactIcon } from "../data/contactIcons";

type Status = "idle" | "sending" | "success" | "error";

// Same contact details as Footer.tsx — proper nouns/identifiers, not
// localized (same convention as research profile links).
const DIRECT_CHANNELS = [
  { key: "email", label: "info@saidmurod.com", href: "mailto:info@saidmurod.com" },
  { key: "phone", label: "+998 91 131 20 71", href: "tel:+998911312071" },
  { key: "telegram", label: "Telegram", href: "https://t.me/saidmurod_hamdam" },
];

const SOCIAL_CHANNELS = [
  { key: "github", label: "GitHub", href: "https://github.com/Saidmurodjon" },
  { key: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/saidmurodjon/" },
  { key: "instagram", label: "Instagram", href: "https://www.instagram.com/saidmurodjon.khamdamov/" },
];

function ChannelIcon({ iconKey }: { iconKey: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] stroke-current fill-none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      {contactIcon(iconKey)}
    </svg>
  );
}

export function ContactPage() {
  const { t } = useLocale();
  const [status, setStatus] = useState<Status>("idle");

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
    "w-full rounded-2xl border border-line-soft bg-bg-raised px-4 py-3 text-sm text-ink outline-none placeholder:text-muted focus:border-accent";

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
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-[var(--pill-primary-ink)] transition-all duration-[250ms] hover:-translate-y-0.5 hover:scale-[1.02] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === "sending" ? t("contact.form.sending") : t("contact.form.submit")}
            </button>

            {status === "success" && <p className="text-sm text-accent">{t("contact.form.success")}</p>}
            {status === "error" && <p className="text-sm text-[var(--pulse)]">{t("contact.form.error")}</p>}
          </form>

          <div className="flex flex-col gap-6">
            <div>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{t("footer.contact")}</h2>
              <div className="flex flex-col gap-2">
                {DIRECT_CHANNELS.map((c) => (
                  <a
                    key={c.key}
                    href={c.href}
                    target={c.key === "telegram" ? "_blank" : undefined}
                    rel={c.key === "telegram" ? "noreferrer" : undefined}
                    className="group flex items-center gap-3 rounded-2xl border border-line-soft bg-bg-raised p-3 no-underline transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-[var(--shadow)]"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-[var(--pill-primary-ink)] transition-transform duration-300 group-hover:scale-110">
                      <ChannelIcon iconKey={c.key} />
                    </span>
                    <span className="truncate text-sm font-medium text-ink">{c.label}</span>
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{t("footer.social")}</h2>
              <div className="flex gap-2">
                {SOCIAL_CHANNELS.map((c) => (
                  <a
                    key={c.key}
                    href={c.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={c.label}
                    title={c.label}
                    className="group flex h-11 w-11 items-center justify-center rounded-full border border-line-soft bg-bg-raised text-ink transition-all hover:-translate-y-0.5 hover:border-accent hover:text-accent hover:shadow-[var(--shadow)]"
                  >
                    <ChannelIcon iconKey={c.key} />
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
