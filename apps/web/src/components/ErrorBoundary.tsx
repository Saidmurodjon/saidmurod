// Sahifani chizishda xato chiqsa React butun daraxtni olib tashlaydi va oq ekran
// qoladi. Shu o'ram uning o'rniga tushunarli xabar va xato haqida yozish yo'lini ko'rsatadi.
import { Component, type ReactNode } from "react";
import { useLocale } from "../i18n/LocaleContext";
import { outlineButton, primaryButton } from "./auth/styles";
import { ReportMistake } from "./ReportMistake";

// Klass, chunki React xatoni ushlashni hook orqali bermaydi.
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? <CrashScreen /> : this.props.children;
  }
}

// Header va Footer ataylab yo'q: xato aynan ularda chiqqan bo'lishi mumkin. Bosh sahifa
// oddiy <a>: to'liq yuklanish buzilgan holatni ham tozalaydi.
function CrashScreen() {
  const { t, linkLocale } = useLocale();
  return (
    <main className="mx-auto flex min-h-dvh max-w-[860px] flex-col items-center justify-center px-5 text-center sm:px-8">
      <h1 className="text-balance text-3xl font-medium tracking-tight text-ink sm:text-5xl">{t("crash.title")}</h1>
      <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">{t("crash.text")}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-2.5">
        <button type="button" onClick={() => window.location.reload()} className={primaryButton}>
          {t("crash.reload")}
        </button>
        <a href={`/${linkLocale}`} className={outlineButton}>
          {t("notFound.cta")}
        </a>
      </div>
      <div className="mt-6 text-sm text-muted">
        <ReportMistake />
      </div>
    </main>
  );
}
