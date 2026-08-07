import { Link } from "react-router-dom";
import { PageShell } from "../components/PageShell";
import { Seo } from "../components/Seo";
import { useLocale } from "../i18n/LocaleContext";
import { usePortfolio } from "../hooks/usePortfolio";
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

function StaticFallback({ professionKey, slug }: { professionKey: ProfessionKey; slug: string }) {
  const { t, locale } = useLocale();
  const { items } = usePortfolio();
  const category: Record<ProfessionKey, string> = {
    developer: "developer",
    energyAudit: "energy-audit",
    researcher: "researcher",
    dataScience: "data-science",
  };
  const filtered = items?.filter((item) => item.categories.includes(category[professionKey])) ?? [];
  const icon: Record<ProfessionKey, string> = { developer: "code", energyAudit: "bolt", researcher: "book", dataScience: "chart" };

  const skillsKey = professionKey === "energyAudit" ? "services" : "skills";
  const skills = t(`professionPages.${professionKey}.${skillsKey}`)
    .split("|")
    .filter(Boolean);

  const title = t(`professions.${professionKey}.title`);

  return (
    <div className="mx-auto max-w-[860px] px-5 py-16 sm:px-8 sm:py-20">
      <Seo title={title} description={`${title} ${t("seo.professions.descriptionSuffix")}`} path={`/professions/${slug}`} />
      <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-bg-raised shadow-[var(--shadow)]">
        <svg viewBox="0 0 24 24" className="h-6 w-6 stroke-accent fill-none" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
          {professionIconPath(icon[professionKey])}
        </svg>
      </div>
      <h1 className="text-4xl font-medium tracking-tight text-ink sm:text-5xl">{title}</h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{t(`professionPages.${professionKey}.intro`)}</p>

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
        <p className="mt-6 max-w-2xl rounded-2xl bg-bg-raised p-4 text-sm leading-relaxed text-muted">{t("professionPages.energyAudit.note")}</p>
      )}

      {professionKey === "dataScience" && (
        <p className="mt-6 max-w-2xl rounded-2xl bg-bg-raised p-4 text-sm leading-relaxed text-muted">
          {t("professionPages.dataScience.projectsNote")}
        </p>
      )}

      {professionKey === "researcher" && (
        <Link
          to={`/${locale}/research`}
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-[var(--pill-primary-ink)] transition-all duration-[250ms] hover:-translate-y-0.5 hover:scale-[1.02] hover:opacity-90"
        >
          {t("professionPages.researcher.cta")} →
        </Link>
      )}

      {filtered.length > 0 && (
        <div className="mt-12 border-t border-line-soft pt-9">
          <h2 className="mb-5 text-xl font-medium">{t("portfolio.title")}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {filtered.map((item) => (
              <div key={item.id} className="rounded-2xl bg-bg-raised p-5">
                <h3 className="font-semibold text-ink">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.techStack.map((tag) => (
                    <span key={tag} className="rounded-full bg-bg px-2.5 py-1 font-mono text-xs text-muted">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function ProfessionPage({ slug }: { slug: string }) {
  const { t, locale } = useLocale();
  const { profession, loading } = useProfession(slug, locale);
  const { items } = usePortfolio();

  if (!profession) {
    const fallbackKey = STATIC_FALLBACK_KEY[slug];
    if (!loading && fallbackKey) {
      return (
        <PageShell>
          <StaticFallback professionKey={fallbackKey} slug={slug} />
        </PageShell>
      );
    }
    if (!loading) {
      return <NotFound />;
    }
    return <PageShell>{null}</PageShell>;
  }

  const filtered = items?.filter((item) => item.categories.includes(profession.slug)) ?? [];

  return (
    <PageShell>
      <div className="mx-auto max-w-[860px] px-5 py-16 sm:px-8 sm:py-20">
        <Seo
          title={profession.title}
          description={`${profession.title} ${t("seo.professions.descriptionSuffix")}`}
          path={`/professions/${profession.slug}`}
        />
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-bg-raised shadow-[var(--shadow)]">
          <svg viewBox="0 0 24 24" className="h-6 w-6 stroke-accent fill-none" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
            {professionIconPath(profession.icon)}
          </svg>
        </div>
        <h1 className="text-4xl font-medium tracking-tight text-ink sm:text-5xl">{profession.title}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{profession.detailIntro}</p>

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
          <p className="mt-6 max-w-2xl rounded-2xl bg-bg-raised p-4 text-sm leading-relaxed text-muted">{profession.note}</p>
        )}

        {profession.ctaLabel && profession.ctaPath && (
          <Link
            to={profession.ctaPath.startsWith("/") ? `/${locale}${profession.ctaPath}` : profession.ctaPath}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-[var(--pill-primary-ink)] transition-all duration-[250ms] hover:-translate-y-0.5 hover:scale-[1.02] hover:opacity-90"
          >
            {profession.ctaLabel} →
          </Link>
        )}

        {filtered.length > 0 && (
          <div className="mt-12 border-t border-line-soft pt-9">
            <h2 className="mb-5 text-xl font-medium">{t("portfolio.title")}</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {filtered.map((item) => (
                <div key={item.id} className="rounded-2xl bg-bg-raised p-5">
                  <h3 className="font-semibold text-ink">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.description}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.techStack.map((tag) => (
                      <span key={tag} className="rounded-full bg-bg px-2.5 py-1 font-mono text-xs text-muted">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </PageShell>
  );
}
