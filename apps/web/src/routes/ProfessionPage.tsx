// /:locale/professions/:slug: bitta yo'nalish haqida batafsil sahifa.
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { PORTFOLIO_URL } from "../config";
import { PageShell } from "../components/PageShell";
import { Seo } from "../components/Seo";
import { useLocale } from "../i18n/LocaleContext";
import { useProfession } from "../hooks/useProfession";
import { professionIconPath } from "../data/professionIcons";
import { NotFound } from "./NotFound";

type ProfessionKey = "developer" | "energyAudit" | "researcher" | "dataScience";

// Slugs seeded by apps/api/src/db/seed.ts for the four original professions —
// used only as a static fallback while /api/professions/:slug hasn't
// resolved yet (loading, or the DB isn't seeded), so the site never shows a
// blank page. Anything the admin adds beyond these renders purely from the DB.
const STATIC_FALLBACK_KEY: Record<string, ProfessionKey> = {
  developer: "developer",
  "energy-audit": "energyAudit",
  researcher: "researcher",
  "data-science": "dataScience",
};

// Yo'nalish matnidan keyingi qism: auditorda malakani tasdiqlovchi sertifikatlar,
// dasturchida ALTIV'dagi loyihalar havolasi, hammasida bog'lanish tugmasi, aks holda sahifa o'quvchini hech qayerga olib bormasdi.
function ProfessionFooter({ slug }: { slug: string }) {
  const { t, locale } = useLocale();
  return (
    <>
      {slug === "energy-audit" && (
        <section className="mt-10 border-t border-line-soft pt-8">
          <h2 className="mb-4 text-xl font-medium text-ink">{t("about.certificates.title")}</h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {["eab", "eas", "basic", "advanced"].map((key) => (
              <li key={key} className="rounded-2xl bg-bg-raised p-4 text-sm leading-relaxed text-muted">
                {t(`about.certificates.${key}`)}
              </li>
            ))}
          </ul>
        </section>
      )}
      {slug === "developer" && (
        <a
          href={PORTFOLIO_URL}
          target="_blank"
          rel="noopener"
          className="mr-3 mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-[var(--pill-primary-ink)] no-underline transition-opacity hover:opacity-90"
        >
          {t("nav.portfolio")}
          <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
        </a>
      )}
      <Link
        to={`/${locale}/contact`}
        className="mt-8 inline-flex items-center gap-2 rounded-full border border-[var(--pill-secondary-border)] bg-[var(--pill-secondary-bg)] px-6 py-3 font-medium text-ink no-underline transition-colors hover:border-accent"
      >
        {t("hero.ctaContact")}
      </Link>
    </>
  );
}

function StaticFallback({ professionKey, slug }: { professionKey: ProfessionKey; slug: string }) {
  const { t, locale } = useLocale();
  const icon: Record<ProfessionKey, string> = { developer: "code", energyAudit: "bolt", researcher: "book", dataScience: "chart" };

  const skillsKey = professionKey === "energyAudit" ? "services" : "skills";
  const skills = t(`professionPages.${professionKey}.${skillsKey}`)
    .split("|")
    .filter(Boolean);

  const title = t(`professions.${professionKey}.title`);

  return (
    <div className="mx-auto max-w-[860px] px-5 py-9 sm:px-8 sm:py-20">
      <Seo title={title} description={`${title}. ${t("seo.professions.descriptionSuffix")}`} path={`/professions/${slug}`} />
      <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-bg-raised shadow-[var(--shadow)]">
        <svg viewBox="0 0 24 24" className="h-6 w-6 stroke-accent fill-none" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
          {professionIconPath(icon[professionKey])}
        </svg>
      </div>
      <h1 className="text-4xl font-medium tracking-tight text-ink sm:text-5xl">{title}</h1>
      <p className="mt-5 prose-justify max-w-2xl text-lg leading-relaxed text-muted">{t(`professionPages.${professionKey}.intro`)}</p>

      {professionKey !== "researcher" && skills.length > 0 && (
        <div className="mt-9 flex flex-wrap gap-2">
          {skills.map((skill) => (
            <span key={skill} className="rounded-full bg-bg-raised px-3.5 py-1.5 text-sm text-muted">
              {skill}
            </span>
          ))}
        </div>
      )}

      {professionKey === "energyAudit" && (
        <p className="prose-justify mt-6 max-w-2xl rounded-2xl bg-bg-raised p-4 text-sm leading-relaxed text-muted">{t("professionPages.energyAudit.note")}</p>
      )}

      {professionKey === "researcher" && (
        <Link
          to={`/${locale}/research`}
          className="mr-3 mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-[var(--pill-primary-ink)] transition-all duration-[250ms] hover:-translate-y-0.5 hover:scale-[1.02] hover:opacity-90"
        >
          {t("professionPages.researcher.cta")} →
        </Link>
      )}

      <ProfessionFooter slug={slug} />
    </div>
  );
}

export function ProfessionPage({ slug }: { slug: string }) {
  const { locale } = useLocale();
  const { profession, loading, notFound } = useProfession(slug, locale);

  if (!profession) {
    const fallbackKey = STATIC_FALLBACK_KEY[slug];
    if (!loading && !notFound && fallbackKey) {
      return (
        <PageShell>
          <StaticFallback professionKey={fallbackKey} slug={slug} />
        </PageShell>
      );
    }
    if (!loading) {
      return <NotFound />;
    }
    return <PageShell pending>{null}</PageShell>;
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-[860px] px-5 py-9 sm:px-8 sm:py-20">
        <Seo
          title={profession.title}
          description={profession.shortDescription}
          path={`/professions/${profession.slug}`}
        />
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-bg-raised shadow-[var(--shadow)]">
          <svg viewBox="0 0 24 24" className="h-6 w-6 stroke-accent fill-none" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
            {professionIconPath(profession.icon)}
          </svg>
        </div>
        <h1 className="text-4xl font-medium tracking-tight text-ink sm:text-5xl">{profession.title}</h1>
        <p className="mt-5 prose-justify max-w-2xl text-lg leading-relaxed text-muted">{profession.detailIntro}</p>

        {profession.skillsLabel && profession.skills.length > 0 && (
          <div className="mt-9 flex flex-wrap gap-2">
            {profession.skills.map((skill) => (
              <span key={skill} className="rounded-full bg-bg-raised px-3.5 py-1.5 text-sm text-muted">
                {skill}
              </span>
            ))}
          </div>
        )}

        {profession.note && (
          <p className="prose-justify mt-6 max-w-2xl rounded-2xl bg-bg-raised p-4 text-sm leading-relaxed text-muted">{profession.note}</p>
        )}

        {profession.ctaLabel && profession.ctaPath && (
          <Link
            to={profession.ctaPath.startsWith("/") ? `/${locale}${profession.ctaPath}` : profession.ctaPath}
            className="mr-3 mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-[var(--pill-primary-ink)] transition-all duration-[250ms] hover:-translate-y-0.5 hover:scale-[1.02] hover:opacity-90"
          >
            {profession.ctaLabel} →
          </Link>
        )}

        <ProfessionFooter slug={profession.slug} />
      </div>
    </PageShell>
  );
}
