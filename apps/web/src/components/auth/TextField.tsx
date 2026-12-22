// Ikonkali kiritish maydoni. Parol turida ko'rsatish tugmasi bor. Xato matni
// maydonning o'z ostida chiqadi va unga aria-describedby bilan bog'lanadi.
import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff, type LucideIcon } from "lucide-react";
import { useLocale } from "../../i18n/LocaleContext";
import { warnText } from "./styles";

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  id: string;
  label: string;
  icon: LucideIcon;
  hint?: string;
  error?: string;
  onChange: (value: string) => void;
}

export function TextField({ id, label, icon: Icon, hint, error, onChange, type = "text", ...input }: TextFieldProps) {
  const { t } = useLocale();
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === "password";
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined;

  return (
    <div className="mt-3 sm:mt-3.5">
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
        {label}
      </label>
      <div className="group relative">
        <Icon
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted group-focus-within:text-accent"
        />
        {/* text-base: 16px dan kichik bo'lsa iOS maydonga bosilganda sahifani kattalashtiradi */}
        <input
          {...input}
          id={id}
          name={id}
          type={isPassword && revealed ? "text" : type}
          onChange={(e) => onChange(e.target.value)}
          aria-required="true"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`h-12 w-full rounded-2xl border bg-bg-raised pl-12 text-base text-ink outline-none transition-[border-color,box-shadow] focus:border-accent focus:ring-4 focus:ring-accent/20 ${
            isPassword ? "pr-12" : "pr-4"
          } ${error ? "border-pulse" : "border-[var(--pill-secondary-border)]"}`}
        />
        {isPassword && (
          <button
            type="button"
            aria-label={t(revealed ? "auth.hidePassword" : "auth.showPassword")}
            onClick={() => setRevealed((v) => !v)}
            className="absolute right-0.5 top-1/2 grid h-11 w-11 -translate-y-1/2 cursor-pointer place-items-center rounded-2xl text-muted hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
          >
            {revealed ? <EyeOff aria-hidden="true" className="h-5 w-5" /> : <Eye aria-hidden="true" className="h-5 w-5" />}
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className={`mt-1.5 text-sm ${warnText}`}>
          {error}
        </p>
      )}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
