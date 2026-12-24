// Email va parol bilan kirish formasi.
import { useState, type FormEvent } from "react";
import { Lock, Mail } from "lucide-react";
import { useLocale } from "../../i18n/LocaleContext";
import { toAuthErrorCode, type AuthErrorCode } from "./authApi";
import { Notice } from "./Notice";
import { SubmitButton } from "./SubmitButton";
import { TextField } from "./TextField";
import { emailError, focusFirstError, PASSWORD_MAX } from "./validation";

export function SignInForm({
  email,
  onEmailChange,
  onSubmit,
  login,
}: {
  email: string;
  onEmailChange: (email: string) => void;
  onSubmit: () => void;
  /** Tashrif buyuruvchi yoki admin sifatida kirish: qaysi biri ekanini sahifa hal qiladi. */
  login: (input: { email: string; password: string }) => Promise<void>;
}) {
  const { t } = useLocale();
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [failure, setFailure] = useState<AuthErrorCode | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit();
    setFailure(null);
    const found = { email: emailError(email), password: password ? undefined : "auth.errors.required" };
    setErrors(found);
    if (!focusFirstError(found)) return;
    setBusy(true);
    try {
      await login({ email: email.trim(), password });
    } catch (error) {
      setFailure(toAuthErrorCode(error));
      setBusy(false);
    }
  }

  return (
    <form noValidate onSubmit={(e) => void handleSubmit(e)}>
      <TextField
        id="email"
        type="email"
        label={t("auth.fields.email")}
        icon={Mail}
        value={email}
        onChange={(v) => {
          onEmailChange(v);
          setErrors((prev) => ({ ...prev, email: undefined }));
        }}
        error={errors.email && t(errors.email)}
        autoComplete="email"
        autoCapitalize="off"
        spellCheck={false}
        maxLength={254}
      />
      <TextField
        id="password"
        type="password"
        label={t("auth.fields.password")}
        icon={Lock}
        value={password}
        onChange={(v) => {
          setPassword(v);
          setErrors((prev) => ({ ...prev, password: undefined }));
        }}
        error={errors.password && t(errors.password)}
        autoComplete="current-password"
        maxLength={PASSWORD_MAX}
      />
      <SubmitButton busy={busy}>{t("auth.signin")}</SubmitButton>
      {failure && (
        <div className="mt-3">
          <Notice tone="error">{t(`auth.errors.${failure}`)}</Notice>
        </div>
      )}
    </form>
  );
}
