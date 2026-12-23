// /:locale/about: tajriba, ko'nikmalar, ta'lim va sertifikatlar.
import type { ReactNode } from "react";
import { FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { PageShell } from "../components/PageShell";
import { Seo } from "../components/Seo";
import { useLocale } from "../i18n/LocaleContext";
import { useCv } from "../hooks/useCv";
import { useEducationStages } from "../hooks/useEducationStages";

function Section({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <div id={id} className="scroll-mt-14 border-t border-line-soft py-7 first:border-t-0 sm:py-10 first:pt-0">
      <h2 className="mb-4 text-xl sm:mb-5 font-medium">{title}</h2>
      {children}
    </div>
  );
}

export function About() {
  const { t, locale } = useLocale();
  const { cv } = useCv();
  const { stages } = useEducationStages(locale);
  // Bosqichlar eskidan yangiga keladi. Bu yerda CV'dagidek eng yangisi (PhD) birinchi turadi.
  const educationItems = (
    stages && stages.length > 0
      ? stages.map((s) => ({ key: s.slug, text: s.description }))
      : (["bachelor", "master", "phd"] as const).map((key) => ({ key, text: t(`about.education.${key}`) }))
  ).reverse();

  return (
    <PageShell>
      <Seo title={t("seo.about.title")} description={t("seo.about.description")} path="/about" />
      <div className="mx-auto max-w-[860px] px-5 py-9 sm:px-8 sm:py-20">
        <p className="text-[0.85rem] font-medium text-muted">{t("about.role")}</p>
        <h1 className="mt-3 text-4xl font-medium tracking-tight text-ink sm:text-5xl">{t("about.title")}</h1>
        <p className="prose-justify mt-3 text-sm text-muted">{t("about.fullName")}</p>
        <p className="mt-4 prose-justify max-w-2xl text-base sm:mt-6 sm:text-lg leading-relaxed text-muted">{t("about.bio")}</p>
        {/* Bosh sahifadagi ikkinchi darajali tugma ko'rinishi: bu sahifada asosiy narsa matn, CV emas. */}
        <div className="mb-8 mt-5 sm:mb-10 sm:mt-6">
          {cv && (
            <Link
              to={`/${locale}/cv`}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--pill-secondary-border)] bg-[var(--pill-secondary-bg)] px-6 py-3 font-medium text-ink no-underline transition-colors hover:border-accent"
            >
              <FileText aria-hidden="true" className="h-4 w-4" />
              {t("cv.aboutRequest")}
            </Link>
          )}
        </div>

        <Section title={t("about.skills.title")}>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {["dev", "energy", "research", "data"].map((key) => (
              <li key={key} className="rounded-2xl bg-bg-raised p-4 text-sm leading-relaxed text-muted">
                {t(`about.skills.${key}`)}
              </li>
            ))}
          </ul>
        </Section>

        <Section id="timeline" title={t("about.timeline.title")}>
          <ol className="flex flex-col gap-4 border-l border-line-soft pl-5">
            {["item1", "item2", "item3", "item4", "item5", "item6", "item7", "item8"].map((key) => (
              <li key={key} className="relative text-sm leading-relaxed text-muted before:absolute before:-left-[1.42rem] before:top-1.5 before:h-2 before:w-2 before:rounded-full before:bg-accent">
                {t(`about.timeline.${key}`)}
              </li>
            ))}
          </ol>
        </Section>

        <Section title={t("about.education.title")}>
          <ul className="flex flex-col gap-3">
            {educationItems.map((item) => (
              <li key={item.key} className="text-sm leading-relaxed text-muted">
                {item.text}
              </li>
            ))}
          </ul>
        </Section>

        <Section title={t("about.certificates.title")}>
          <ul className="flex flex-col gap-3">
            {["eab", "eas", "basic", "advanced", "initiative", "englishForScience"].map((key) => (
              <li key={key} className="text-sm leading-relaxed text-muted">
                {t(`about.certificates.${key}`)}
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </PageShell>
  );
}
