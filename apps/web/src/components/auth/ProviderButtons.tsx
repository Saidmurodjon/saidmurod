// Google, GitHub va Telegram tugmalari hamda Telegram tasdig'ini kutish oynachasi.
// Faqat serverda yoqilgan usullar chiziladi.
import { useEffect, useRef } from "react";
import type { AuthProviders, AuthUser } from "@saidmurod/shared";
import { ExternalLink, LoaderCircle } from "lucide-react";
import { useLocale } from "../../i18n/LocaleContext";
import { rememberSignIn } from "../../hooks/useAuth";
import { useAuthTelegram } from "../../hooks/useAuthTelegram";
import { oauthUrl } from "./authApi";
import { Notice } from "./Notice";
import { ProviderIcon } from "./providerIcons";
import { outlineButton, primaryButton, textButton } from "./styles";

export function ProviderButtons({
  providers,
  next,
  onSignedIn,
}: {
  providers: AuthProviders;
  next: string;
  onSignedIn: (user: AuthUser) => void;
}) {
  const { t, locale } = useLocale();
  const telegram = useAuthTelegram(onSignedIn);
  const telegramButtonRef = useRef<HTMLButtonElement | null>(null);
  const waitingRef = useRef<HTMLDivElement | null>(null);
  const isWaiting = telegram.session !== null;

  // Oynacha ochilganda fokus unga o'tadi: aks holda klaviatura fokusi bloklangan
  // tugmada qolib yo'qolardi.
  useEffect(() => {
    if (isWaiting) waitingRef.current?.focus();
  }, [isWaiting]);

  function cancelTelegram() {
    telegram.cancel();
    // Tugma shu chizilishdan keyin yana faol bo'ladi.
    window.setTimeout(() => telegramButtonRef.current?.focus());
  }

  const pairClass = providers.github && providers.telegram ? "min-[381px]:grid-cols-2" : "";

  return (
    <div>
      {providers.google && (
        <a
          href={oauthUrl("google", locale, next)}
          onClick={() => rememberSignIn(true)}
          className={`${outlineButton} w-full`}
        >
          <ProviderIcon provider="google" />
          {t("auth.google")}
        </a>
      )}

      {(providers.github || providers.telegram) && (
        <div className={`mt-2.5 grid gap-2.5 ${pairClass}`}>
          {providers.github && (
            <a
              href={oauthUrl("github", locale, next)}
              onClick={() => rememberSignIn(true)}
              className={`${outlineButton} px-3`}
            >
              <ProviderIcon provider="github" />
              {t("auth.github")}
            </a>
          )}
          {providers.telegram && (
            <button
              ref={telegramButtonRef}
              type="button"
              disabled={telegram.starting || isWaiting}
              aria-busy={telegram.starting}
              onClick={() => void telegram.start()}
              className={`${outlineButton} px-3`}
            >
              {telegram.starting ? (
                <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin motion-reduce:animate-none" />
              ) : (
                <ProviderIcon provider="telegram" />
              )}
              {t("auth.telegram")}
            </button>
          )}
        </div>
      )}

      {telegram.session && (
        <div
          ref={waitingRef}
          role="group"
          tabIndex={-1}
          aria-labelledby="tg-wait-title"
          aria-describedby="tg-wait-text tg-wait-code"
          className="mt-3 rounded-2xl border border-accent/40 bg-accent/10 p-4 outline-none"
        >
          <p id="tg-wait-title" className="font-semibold text-ink">
            {t("auth.tg.title")}
          </p>
          <p id="tg-wait-text" className="mt-1 text-sm leading-relaxed text-muted">
            {t("auth.tg.text")}
          </p>
          {telegram.session.code && (
            <p id="tg-wait-code" className="mt-2.5 text-sm text-muted">
              {t("auth.tg.code")}
              <b className="mt-1 block font-mono text-3xl font-semibold tracking-[0.2em] text-ink">{telegram.session.code}</b>
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
            <a href={telegram.session.url} target="_blank" rel="noopener noreferrer" className={primaryButton}>
              {t("auth.tg.open")}
              <ExternalLink aria-hidden="true" className="h-4 w-4" />
            </a>
            <button type="button" onClick={cancelTelegram} className={textButton}>
              {t("auth.tg.cancel")}
            </button>
          </div>
          <p role="status" className="mt-2 flex items-center gap-2 text-sm text-muted">
            <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" />
            {t("auth.tg.waiting")}
          </p>
        </div>
      )}

      {telegram.error && (
        <div className="mt-3">
          <Notice tone="error">{t(telegram.error === "expired" ? "auth.tg.expired" : `auth.errors.${telegram.error}`)}</Notice>
        </div>
      )}
    </div>
  );
}
