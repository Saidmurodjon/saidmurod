import { useState, type FormEvent } from "react";
import { PageShell } from "../components/PageShell";
import { useLocale } from "../i18n/LocaleContext";
import { API_BASE_URL } from "../config";

type Status = "idle" | "sending" | "success" | "error";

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
      <div className="mx-auto max-w-[640px] px-5 py-16 sm:px-8 sm:py-20">
        <h1 className="text-4xl font-medium tracking-tight text-ink sm:text-5xl">{t("contact.title")}</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">{t("contact.lede")}</p>

        <form onSubmit={handleSubmit} className="mt-9 flex flex-col gap-4">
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
      </div>
    </PageShell>
  );
}
