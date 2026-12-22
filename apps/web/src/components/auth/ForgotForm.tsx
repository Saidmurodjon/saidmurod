// Parolni tiklash havolasini so'rash. Javob email ro'yxatda bor-yo'qligini
// oshkor qilmaydi, shuning uchun muvaffaqiyat matni ham shartli yozilgan.
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useLocale } from "../../i18n/LocaleContext";
import { toAuthErrorCode, type AuthErrorCode } from "./authApi";
import { Notice } from "./Notice";
import { SubmitButton } from "./SubmitButton";
import { TextField } from "./TextField";
import { textButton } from "./styles";
import { emailError, focusFirstError } from "./validation";

export function ForgotForm({
  email,
  onEmailChange,
  onBack,
}: {
  email: string;
  onEmailChange: (email: string) => void;
  onBack: () => void;
}) {
  const { t, locale } = useLocale();
  const { requestReset } = useAuth();
  const [error, setError] = useState<string | undefined>();
  const [result, setResult] = useState<"sent" | AuthErrorCode | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.getElementById("email")?.focus();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setResult(null);
    const found = { email: emailError(email) };
    setError(found.email);
    if (!focusFirstError(found)) return;
    setBusy(true);
    try {
      await requestReset({ email: email.trim(), locale });
      setResult("sent");
    } catch (e) {
      setResult(toAuthErrorCode(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-rise">
      <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{t("auth.forgot.title")}</h1>
      <p className="prose-justify mt-2 leading-relaxed text-muted">{t("auth.forgot.lead")}</p>
      <form noValidate onSubmit={(e) => void handleSubmit(e)}>
        <TextField
          id="email"
          type="email"
          label={t("auth.fields.email")}
          icon={Mail}
          value={email}
          onChange={(v) => {
            onEmailChange(v);
            setError(undefined);
          }}
          error={error && t(error)}
          autoComplete="email"
          autoCapitalize="off"
          spellCheck={false}
          maxLength={254}
        />
        <SubmitButton busy={busy}>{t("auth.forgot.submit")}</SubmitButton>
      </form>
      {result && (
        <div className="mt-3">
          <Notice tone={result === "sent" ? "success" : "error"}>
            {t(result === "sent" ? "auth.forgot.sent" : `auth.errors.${result}`)}
          </Notice>
        </div>
      )}
      <button type="button" onClick={onBack} className={`${textButton} mt-3`}>
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        {t("auth.back")}
      </button>
    </div>
  );
}
