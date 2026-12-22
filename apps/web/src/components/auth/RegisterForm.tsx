// Ro'yxatdan o'tish formasi: ism, email, ikki marta parol va maxfiylik roziligi.
import { useState, type FormEvent } from "react";
import { Lock, Mail, User } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useLocale } from "../../i18n/LocaleContext";
import { toAuthErrorCode, type AuthErrorCode } from "./authApi";
import { Notice } from "./Notice";
import { PrivacyText } from "./PrivacyText";
import { SubmitButton } from "./SubmitButton";
import { warnText } from "./styles";
import { TextField } from "./TextField";
import { emailError, focusFirstError, newPasswordError, PASSWORD_MAX, repeatPasswordError } from "./validation";

export function RegisterForm({
  email,
  onEmailChange,
  onSubmit,
}: {
  email: string;
  onEmailChange: (email: string) => void;
  onSubmit: () => void;
}) {
  const { t, locale } = useLocale();
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [failure, setFailure] = useState<AuthErrorCode | null>(null);
  const [busy, setBusy] = useState(false);

  function clearError(id: string) {
    setErrors((prev) => ({ ...prev, [id]: undefined }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit();
    setFailure(null);
    const found = {
      name: name.trim() ? undefined : "auth.errors.required",
      email: emailError(email),
      password: newPasswordError(password),
      password2: repeatPasswordError(repeat, password),
      consent: consent ? undefined : "auth.errors.consent",
    };
    setErrors(found);
    if (!focusFirstError(found)) return;
    setBusy(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password, locale });
    } catch (error) {
      setFailure(toAuthErrorCode(error));
      setBusy(false);
    }
  }

  return (
    <form noValidate onSubmit={(e) => void handleSubmit(e)}>
      <TextField
        id="name"
        label={t("auth.fields.name")}
        icon={User}
        value={name}
        onChange={(v) => {
          setName(v);
          clearError("name");
        }}
        error={errors.name && t(errors.name)}
        autoComplete="name"
        maxLength={80}
      />
      <TextField
        id="email"
        type="email"
        label={t("auth.fields.email")}
        icon={Mail}
        value={email}
        onChange={(v) => {
          onEmailChange(v);
          clearError("email");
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
          clearError("password");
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
          clearError("password2");
        }}
        error={errors.password2 && t(errors.password2)}
        autoComplete="new-password"
        maxLength={PASSWORD_MAX}
      />
      <label htmlFor="consent" className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 text-sm leading-relaxed text-muted">
        <input
          id="consent"
          type="checkbox"
          checked={consent}
          onChange={(e) => {
            setConsent(e.target.checked);
            clearError("consent");
          }}
          aria-required="true"
          aria-invalid={errors.consent ? true : undefined}
          aria-describedby={errors.consent ? "consent-error" : undefined}
          className="h-[22px] w-[22px] shrink-0 cursor-pointer accent-accent in-data-[theme=dark]:scheme-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        />
        <span>
          <PrivacyText textKey="auth.consent" />
        </span>
      </label>
      {errors.consent && (
        <p id="consent-error" role="alert" className={`text-sm ${warnText}`}>
          {t(errors.consent)}
        </p>
      )}
      <SubmitButton busy={busy}>{t("auth.register")}</SubmitButton>
      {failure && (
        <div className="mt-3">
          <Notice tone="error">{t(`auth.errors.${failure}`)}</Notice>
        </div>
      )}
    </form>
  );
}
