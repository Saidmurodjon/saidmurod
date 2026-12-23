// CV'ni so'rash formasi: ruxsatsiz kelgan odam CV o'rnida shuni ko'radi.
import { useState, type FormEvent } from "react";
import { Mail, User } from "lucide-react";
import { useCvRequest } from "../hooks/useCvRequest";
import { useLocale } from "../i18n/LocaleContext";
import { Notice } from "./auth/Notice";
import { SubmitButton } from "./auth/SubmitButton";
import { TextField } from "./auth/TextField";

/** `problem`: havola bilan keldi, lekin u eskirgan, bekor qilingan yoki qurilmalari to'lgan. */
export function CvRequestForm({ problem }: { problem: "invalid" | "too_many_devices" | null }) {
  const { t } = useLocale();
  const { status, send } = useCvRequest();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [reason, setReason] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    void send({ name: name.trim(), email: email.trim(), subject: t("cv.request.subject"), message: reason.trim() });
  }

  return (
    <div className="mt-6 max-w-[520px]">
      {problem && status !== "success" && (
        <div className="mb-5">
          <Notice tone="error">{t(problem === "invalid" ? "cv.request.expired" : "cv.request.devices")}</Notice>
        </div>
      )}
      {status === "success" ? (
        <Notice tone="success">{t("cv.request.success")}</Notice>
      ) : (
        <>
          <p className="leading-relaxed text-muted">{t("cv.request.text")}</p>
          <form onSubmit={submit} className="mt-5">
            <TextField id="name" label={t("contact.form.name")} icon={User} value={name} onChange={setName} required maxLength={120} pattern=".*\S.*" autoComplete="name" />
            <TextField id="email" type="email" label={t("contact.form.email")} icon={Mail} value={email} onChange={setEmail} required maxLength={254} autoComplete="email" />
            <label htmlFor="reason" className="mb-1.5 mt-3 block text-sm font-semibold text-ink sm:mt-3.5">
              {t("cv.request.reason")}
            </label>
            <textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              minLength={3}
              maxLength={1000}
              rows={4}
              placeholder={t("cv.request.reasonHint")}
              className="w-full rounded-2xl border border-[var(--pill-secondary-border)] bg-bg-raised px-4 py-3 text-base text-ink outline-none transition-[border-color,box-shadow] placeholder:text-muted focus:border-accent focus:ring-4 focus:ring-accent/20"
            />
            <SubmitButton busy={status === "sending"} disabled={!reason.trim()}>
              {t(status === "sending" ? "contact.form.sending" : "cv.request.submit")}
            </SubmitButton>
          </form>
          {(status === "error" || status === "limited") && (
            <div className="mt-4">
              <Notice tone="error">{t(`contact.form.${status}`)}</Notice>
            </div>
          )}
        </>
      )}
    </div>
  );
}
