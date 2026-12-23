// /:locale/cv — admin paneldan yuklangan CV (PDF): ko'rish va yuklab olish.
import { Suspense, lazy } from "react";
import { Download, ExternalLink } from "lucide-react";
import { PageShell } from "../components/PageShell";
import { Seo } from "../components/Seo";
import { cvFileUrl, useCv } from "../hooks/useCv";
import { useLocale } from "../i18n/LocaleContext";

// pdf.js faqat shu sahifaga kerak, qolganlari uning og'irligini ko'tarmasin.
const CvDocument = lazy(() => import("../components/CvDocument"));

const button = "inline-flex items-center gap-2 rounded-full px-6 py-3 font-medium no-underline transition-opacity hover:opacity-90";

/** Telefonda varaq kichrayadi, shuning uchun u yerda PDF'ni alohida ochish tugmasi ham bor. */
export function CvPage() {
  const { t } = useLocale();
  const { cv, failed } = useCv();

  return (
    <PageShell pending={!failed && cv !== null}>
      <Seo title={t("seo.cv.title")} description={t("seo.cv.description")} path="/cv" />
      <div className="mx-auto max-w-[964px] px-5 py-9 sm:px-8 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <h1 className="text-4xl font-semibold tracking-tight text-ink">{t("cv.title")}</h1>
          {cv && (
            <div className="flex flex-wrap gap-3">
              <a href={cvFileUrl(cv, true)} className={`${button} bg-accent text-[var(--pill-primary-ink)]`}>
                <Download aria-hidden="true" className="h-4 w-4" />
                {t("cv.download")}
              </a>
              <a
                href={cvFileUrl(cv)}
                target="_blank"
                rel="noreferrer"
                className={`${button} border border-line-soft text-ink md:hidden`}
              >
                <ExternalLink aria-hidden="true" className="h-4 w-4" />
                {t("cv.open")}
              </a>
            </div>
          )}
        </div>
        {cv && (
          <Suspense fallback={null}>
            <CvDocument url={cvFileUrl(cv)} />
          </Suspense>
        )}
        {(failed || cv === null) && <p className="mt-6 text-muted">{t(failed ? "cv.failed" : "cv.empty")}</p>}
      </div>
    </PageShell>
  );
}
