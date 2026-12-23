// /:locale/cv — CV so'rov bilan ochiladi. Emaildagi havolada `access` kaliti bor: u
// CV'ni ko'rsatadi, yuklab olish tugmasi esa faqat egasi bunga ham ruxsat bersa chiqadi.
import { Suspense, lazy } from "react";
import { useSearchParams } from "react-router-dom";
import { Download, ExternalLink } from "lucide-react";
import { CvRequestForm } from "../components/CvRequestForm";
import { PageShell } from "../components/PageShell";
import { Seo } from "../components/Seo";
import { cvFileUrl, useCv, useCvLink } from "../hooks/useCv";
import { useLocale } from "../i18n/LocaleContext";

// pdf.js faqat shu sahifaga kerak, qolganlari uning og'irligini ko'tarmasin.
const CvDocument = lazy(() => import("../components/CvDocument"));

const button = "inline-flex items-center gap-2 rounded-full px-6 py-3 font-medium no-underline transition-opacity hover:opacity-90";

/** Telefonda varaq kichrayadi, shuning uchun u yerda PDF'ni alohida ochish tugmasi ham bor. */
export function CvPage() {
  const { t } = useLocale();
  const [params] = useSearchParams();
  const accessKey = params.get("access") ?? "";
  const { cv, failed: cvFailed } = useCv();
  const link = useCvLink(accessKey);
  const failed = cvFailed || link === "failed";
  const isAllowed = link === "view" || link === "download";

  return (
    <PageShell pending={!failed && (cv === undefined || link === undefined)}>
      <Seo title={t("seo.cv.title")} description={t("seo.cv.description")} path="/cv" />
      <div className="mx-auto max-w-[964px] px-5 py-9 sm:px-8 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <h1 className="text-4xl font-semibold tracking-tight text-ink">{t("cv.title")}</h1>
          {cv && link === "download" && (
            <div className="flex flex-wrap gap-3">
              <a href={cvFileUrl(accessKey, true)} className={`${button} bg-accent text-[var(--pill-primary-ink)]`}>
                <Download aria-hidden="true" className="h-4 w-4" />
                {t("cv.download")}
              </a>
              <a
                href={cvFileUrl(accessKey)}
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
        {cv && !failed && !isAllowed && link !== undefined && <CvRequestForm problem={link} />}
        {cv && isAllowed && (
          <Suspense fallback={null}>
            <CvDocument url={cvFileUrl(accessKey)} />
          </Suspense>
        )}
        {(failed || cv === null) && <p className="mt-6 text-muted">{t(failed ? "cv.failed" : "cv.empty")}</p>}
      </div>
    </PageShell>
  );
}
