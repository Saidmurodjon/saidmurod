import { useState } from "react";
import { PageShell } from "../components/PageShell";
import { Seo } from "../components/Seo";
import { ProfessionSkills } from "../components/ProfessionSkills";
import { useLocale } from "../i18n/LocaleContext";
import { usePortfolio } from "../hooks/usePortfolio";
import { useProfessions } from "../hooks/useProfessions";

// Static fallback pills shown while /api/professions hasn't resolved yet
// (same fallback pattern as Portfolio.tsx / Professions.tsx).
const FALLBACK_FILTERS: { value: string; labelKey: string }[] = [
  { value: "developer", labelKey: "professions.developer.title" },
  { value: "energy-audit", labelKey: "professions.energyAudit.title" },
  { value: "researcher", labelKey: "professions.researcher.title" },
  { value: "data-science", labelKey: "professions.dataScience.title" },
];

export function PortfolioPage() {
  const { t, locale } = useLocale();
  const { items, loading } = usePortfolio();
  const { professions } = useProfessions(locale);
  const [filter, setFilter] = useState<string>("all");

  const filters =
    professions && professions.length > 0
      ? professions.map((p) => ({ value: p.slug, label: p.title }))
      : FALLBACK_FILTERS.map((f) => ({ value: f.value, label: t(f.labelKey) }));

  const filtered = (items ?? []).filter((item) => filter === "all" || item.categories.includes(filter));
  const activeProfession = professions?.find((p) => p.slug === filter) ?? null;

  return (
    <PageShell>
      <Seo title={t("seo.portfolio.title")} description={t("seo.portfolio.description")} path="/portfolio" />
      <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-20">
        <h1 className="text-4xl font-medium tracking-tight text-ink sm:text-5xl">{t("portfolio.pageTitle")}</h1>

        <div className="mt-8 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              filter === "all" ? "bg-accent text-[var(--pill-primary-ink)]" : "bg-bg-raised text-muted hover:text-ink"
            }`}
          >
            {t("portfolio.filterAll")}
          </button>
          {filters.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                filter === f.value ? "bg-accent text-[var(--pill-primary-ink)]" : "bg-bg-raised text-muted hover:text-ink"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-[1.15rem] sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <div key={item.id} className="flex flex-col gap-3 rounded-[20px] bg-bg-raised p-5">
              <h3 className="font-semibold text-ink">{item.title}</h3>
              <p className="text-sm leading-relaxed text-muted">{item.description}</p>
              <div className="flex flex-wrap gap-1.5">
                {item.techStack.map((tag) => (
                  <span key={tag} className="rounded-full bg-bg px-2.5 py-1 font-mono text-xs text-muted">
                    {tag}
                  </span>
                ))}
              </div>
              <div className="mt-1 flex gap-3">
                {item.githubUrl && (
                  <a href={item.githubUrl} target="_blank" rel="noreferrer" className="text-sm font-medium text-accent no-underline">
                    GitHub →
                  </a>
                )}
                {item.demoUrl && (
                  <a href={item.demoUrl} target="_blank" rel="noreferrer" className="text-sm font-medium text-accent no-underline">
                    Demo →
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        {!loading && filtered.length === 0 && <p className="mt-10 text-muted">{t("portfolio.empty")}</p>}

        <ProfessionSkills profession={activeProfession} />
      </div>
    </PageShell>
  );
}
