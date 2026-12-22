// /:locale/reset?token= — xatdagi havola orqali yangi parol o'rnatish.
import { useState, type FormEvent } from "react";
import { ArrowLeft, Lock } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AuthLayout } from "../components/auth/AuthLayout";
import { Notice } from "../components/auth/Notice";
import { SubmitButton } from "../components/auth/SubmitButton";
import { TextField } from "../components/auth/TextField";
import { toAuthErrorCode, type AuthErrorCode } from "../components/auth/authApi";
import { textButton } from "../components/auth/styles";
import { focusFirstError, newPasswordError, PASSWORD_MAX, repeatPasswordError } from "../components/auth/validation";
import { Seo } from "../components/Seo";
import { useAuth } from "../hooks/useAuth";
import { useLocale } from "../i18n/LocaleContext";

export function ResetPage() {
  const { t, locale } = useLocale();
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // Bir marta o'qiladi: til almashtirilganda manzildagi so'rov qismi tushib qoladi.
  const [token] = useState(() => params.get("token") ?? "");
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [failure, setFailure] = useState<AuthErrorCode | null>(token ? null : "bad_token");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFailure(null);
    const found = { password: newPasswordError(password), password2: repeatPasswordError(repeat, password) };
    setErrors(found);
    if (!focusFirstError(found)) return;
    setBusy(true);
    try {
      await resetPassword({ token, password });
      // replace: ishlatilgan token manzil satrida ham, "orqaga" tarixida ham qolmaydi.
      navigate(`/${locale}/account`, { replace: true, state: { notice: { tone: "success", key: "auth.reset.done" } } });
    } catch (error) {
      const code = toAuthErrorCode(error);
      if (code === "bad_token" || code === "expired") window.history.replaceState(null, "", window.location.pathname);
      setFailure(code);
      setBusy(false);
    }
  }

  return (
    <AuthLayout ready>
      <Seo title={t("auth.reset.title")} description={t("seo.login.description")} path="/reset" noindex />
      <div className="auth-rise">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{t("auth.reset.title")}</h1>
        <form noValidate onSubmit={(e) => void handleSubmit(e)}>
          <TextField
            id="password"
            type="password"
            label={t("auth.fields.newPassword")}
            icon={Lock}
            value={password}
            onChange={(v) => {
              setPassword(v);
              setErrors((prev) => ({ ...prev, password: undefined }));
            }}
            error={errors.password && t(errors.password)}
            hint={errors.password ? undefined : t("auth.passwordHint")}
            autoComplete="new-password"
            maxLength={PASSWORD_MAX}
          />
          <TextField
            id="password2"
            type="password"
            label={t("auth.fields.repeat")}
            icon={Lock}
            value={repeat}
            onChange={(v) => {
              setRepeat(v);
              setErrors((prev) => ({ ...prev, password2: undefined }));
            }}
            error={errors.password2 && t(errors.password2)}
            autoComplete="new-password"
            maxLength={PASSWORD_MAX}
          />
          <SubmitButton busy={busy} disabled={!token}>
            {t("auth.reset.submit")}
          </SubmitButton>
        </form>
        {failure && (
          <div className="mt-3">
            <Notice tone="error">{t(`auth.errors.${failure}`)}</Notice>
          </div>
        )}
        <Link to={`/${locale}/login`} className={`${textButton} mt-3`}>
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          {t("auth.back")}
        </Link>
      </div>
    </AuthLayout>
  );
}
