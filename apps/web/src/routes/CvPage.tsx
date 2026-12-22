// /:locale/cv — admin paneldan yuklangan CV (PDF): ko'rish va yuklab olish.
import { Download, ExternalLink } from "lucide-react";
import { PageShell } from "../components/PageShell";
import { Seo } from "../components/Seo";
import { cvFileUrl, useCv } from "../hooks/useCv";
import { useLocale } from "../i18n/LocaleContext";

const button = "inline-flex items-center gap-2 rounded-full px-6 py-3 font-medium no-underline transition-opacity hover:opacity-90";

/** PDF sahifa ichida faqat md dan ko'rsatiladi: telefon brauzerlari uni iframe'da ochmaydi yoki bitta betini chizadi. */
export function CvPage() {
  const { t } = useLocale();
  const { cv, failed } = useCv();

  return (
    <PageShell>
      <Seo title={t("seo.cv.title")} description={t("seo.cv.description")} path="/cv" />
      <div className="mx-auto max-w-[1100px] px-5 py-12 sm:px-8 sm:py-16">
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
          <iframe
            src={cvFileUrl(cv)}
            title={t("cv.title")}
            loading="lazy"
            className="mt-8 hidden h-[85vh] w-full rounded-2xl border border-line-soft md:block"
          />
        )}
        {(failed || cv === null) && <p className="mt-6 text-muted">{t(failed ? "cv.failed" : "cv.empty")}</p>}
      </div>
    </PageShell>
  );
}
