// /:locale/cv — rezyume sahifasi. PDF shu sahifani chop etish orqali olinadi
// (`bun run cv:pdf`), shuning uchun tugma tayyor faylni beradi: brauzerning
// "chop etish" oynasi har qurilmada boshqacha natija berardi.
import { Download } from "lucide-react";
import { PageShell } from "../components/PageShell";
import { Seo } from "../components/Seo";
import { CvDocument } from "../components/cv/CvDocument";
import { cvPdfPath } from "../components/cv/cvData";
import { useLocale } from "../i18n/LocaleContext";

/** CV sahifasi: yuklab olish tugmasi va hujjat. */
export function CvPage() {
  const { t, locale } = useLocale();

  return (
    <PageShell>
      <Seo title={t("seo.cv.title")} description={t("seo.cv.description")} path="/cv" />
      <div className="cv-page">
        <div className="mb-6 flex justify-end print:hidden">
          <a
            href={cvPdfPath(locale)}
            download
            className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-[var(--pill-primary-ink)] no-underline transition-opacity hover:opacity-90"
          >
            <Download aria-hidden="true" className="h-4 w-4" />
            {t("cv.download")}
          </a>
        </div>
        <CvDocument />
      </div>
    </PageShell>
  );
}
