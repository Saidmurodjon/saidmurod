import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { PortfolioCategory } from "@saidmurod/shared";
import { PageShell } from "../components/PageShell";
import { useLocale } from "../i18n/LocaleContext";
import { usePortfolio } from "../hooks/usePortfolio";
import type { ProfessionKey } from "../data/professions";

const ICONS: Record<ProfessionKey, ReactNode> = {
  developer: (
    <path d="M8 9l-4 3 4 3M16 9l4 3-4 3M13 6l-2 12" />
  ),
  energyAudit: <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />,
  researcher: <path d="M4 19.5A2.5 2.5 0 016.5 17H20M4 19.5V6.5A2.5 2.5 0 016.5 4H20v15" />,
  dataScience: (
    <>
      <circle cx="6" cy="18" r="2" />
      <circle cx="18" cy="6" r="2" />
      <circle cx="18" cy="18" r="2" />
      <path d="M8 18h8M7.4 16.6L16.6 7.4" />
    </>
  ),
};

const CATEGORY: Record<ProfessionKey, PortfolioCategory> = {
  developer: "developer",
  energyAudit: "energy-audit",
  researcher: "researcher",
  dataScience: "data-science",
};

export function ProfessionPage({ professionKey }: { professionKey: ProfessionKey }) {
  const { t, locale } = useLocale();
  const { items } = usePortfolio();
  const filtered = items?.filter((item) => item.category === CATEGORY[professionKey]) ?? [];

  const skillsKey = professionKey === "energyAudit" ? "services" : "skills";
  const skills = t(`professionPages.${professionKey}.${skillsKey}`)
    .split("|")
    .filter(Boolean);

  return (
    <PageShell>
      <div className="mx-auto max-w-[860px] px-5 py-16 sm:px-8 sm:py-20">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-bg-raised shadow-[var(--shadow)]">
          <svg viewBox="0 0 24 24" className="h-6 w-6 stroke-accent fill-none" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
            {ICONS[professionKey]}
          </svg>
        </div>
        <h1 className="text-4xl font-medium tracking-tight text-ink sm:text-5xl">{t(`professions.${professionKey}.title`)}</h1>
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
          <p className="mt-6 max-w-2xl rounded-2xl bg-bg-raised p-4 text-sm leading-relaxed text-muted">
            {t("professionPages.energyAudit.note")}
          </p>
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
    </PageShell>
  );
}
