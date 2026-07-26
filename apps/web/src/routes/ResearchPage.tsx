import { useState } from "react";
import { PageShell } from "../components/PageShell";
import { useLocale } from "../i18n/LocaleContext";
import { usePublications } from "../hooks/usePublications";
import { useResearchProfile } from "../hooks/useResearchProfile";
import { useProfileLinks } from "../hooks/useProfileLinks";
import { useEducationStages } from "../hooks/useEducationStages";
import { useReveal } from "../hooks/useReveal";

// Static fallbacks below mirror today's seeded content (see
// apps/api/src/db/seed.ts) and are only shown while the DB-backed hooks
// haven't resolved yet — same resilience pattern as Professions.tsx.
const FALLBACK_LINKS = [
  { key: "GS", label: "Google Scholar", mono: "GS", href: "https://scholar.google.com/citations?user=BaANHkUAAAAJ&hl=en", tone: "accent" as const },
  { key: "OR", label: "ORCID", mono: "OR", href: "https://orcid.org/0009-0001-5136-5830", tone: "pulse" as const, sub: "0009-0001-5136-5830" },
  {
    key: "SC",
    label: "Scopus",
    mono: "SC",
    href: "https://www.scopus.com/authid/detail.uri?authorId=59227849800",
    tone: "accent" as const,
    sub: "59227849800",
  },
  {
    key: "WS",
    label: "Web of Science",
    mono: "WS",
    href: "https://www.webofscience.com/wos/author/record/QQC-3251-2026",
    tone: "pulse" as const,
    sub: "QQC-3251-2026",
  },
];

export function ResearchPage() {
  const { t, locale } = useLocale();
  const { items } = usePublications();
  const { profile } = useResearchProfile(locale);
  const { links } = useProfileLinks();
  const { stages } = useEducationStages(locale);

  const interests = profile ? profile.interests : t("research.interests").split("|");
  const affiliation = profile ? profile.affiliation : t("research.affiliation");
  const intro = profile ? profile.intro : t("research.intro");
  const citations = profile ? profile.citations : 6;
  const hIndex = profile ? profile.hIndex : 2;

  const displayLinks =
    links && links.length > 0
      ? links.map((l) => ({ key: String(l.id), label: l.label, mono: l.mono, href: l.href, tone: l.tone, sub: l.sub ?? undefined }))
      : FALLBACK_LINKS;

  const displayStages =
    stages && stages.length > 0
      ? stages.map((s) => ({ key: s.slug, label: s.label, year: s.year ?? "—", ongoing: s.ongoing, description: s.description }))
      : (["bachelor", "master", "phd"] as const).map((slug) => ({
          key: slug,
          label: t(`research.education.${slug}Label`),
          year: slug === "bachelor" ? "2023" : slug === "master" ? "2025" : "—",
          ongoing: slug === "phd",
          description: t(`about.education.${slug}`),
        }));

  const [openStage, setOpenStage] = useState<string | null>(() => displayStages.find((s) => s.ongoing)?.key ?? null);
  const { ref: eduRef, visible: eduVisible } = useReveal<HTMLDivElement>();

  return (
    <PageShell>
      <div className="mx-auto max-w-[860px] px-5 py-16 sm:px-8 sm:py-20">
        <h1 className="text-4xl font-medium tracking-tight text-ink sm:text-5xl">{t("research.title")}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{intro}</p>

        <div className="mt-9 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{t("research.affiliationLabel")}</h2>
            <p className="text-sm leading-relaxed text-ink">{affiliation}</p>
          </div>
          <div>
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{t("research.statsLabel")}</h2>
            <p className="text-sm text-ink">
              <b className="font-mono tabular-nums text-accent">{citations}</b> {t("research.citations")}
              {" · "}
              <b className="font-mono tabular-nums text-accent">{hIndex}</b> {t("research.hIndex")}
            </p>
          </div>
        </div>

        <div className="mt-8">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{t("research.interestsLabel")}</h2>
          <div className="flex flex-wrap gap-2">
            {interests.map((tag) => (
              <span key={tag} className="rounded-full bg-bg-raised px-3.5 py-1.5 text-sm text-muted">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div
          ref={eduRef}
          className={`mt-8 transition-all duration-700 ${eduVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
        >
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{t("research.educationLabel")}</h2>
          <ol className="flex flex-col border-l border-line-soft pl-5">
            {displayStages.map((stage) => {
              const isOpen = openStage === stage.key;
              return (
                <li key={stage.key} className="relative">
                  <span
                    className={`absolute -left-[1.42rem] top-4 h-2 w-2 rounded-full ${stage.ongoing ? "bg-[var(--pulse)] animate-pulse" : "bg-accent"}`}
                  />
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenStage(isOpen ? null : stage.key)}
                    className="flex w-full items-center justify-between gap-3 py-3 text-left"
                  >
                    <span className="text-sm font-medium text-ink">
                      {stage.label}
                      <span className="ml-2 font-mono text-xs tabular-nums text-muted">{stage.year}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[0.7rem] font-medium ${
                          stage.ongoing ? "bg-bg-raised text-[var(--pulse)]" : "bg-[var(--pill-secondary-bg)] text-accent"
                        }`}
                      >
                        {stage.ongoing ? t("research.education.ongoing") : t("research.education.completed")}
                      </span>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={`h-3 w-3 shrink-0 stroke-muted transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                      >
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </span>
                  </button>
                  {isOpen && <p className="mb-4 max-w-xl text-sm leading-relaxed text-muted">{stage.description}</p>}
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-8">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{t("research.profilesLabel")}</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {displayLinks.map((p) => (
              <a
                key={p.key}
                href={p.href}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-3 rounded-2xl border border-line-soft bg-bg-raised p-3.5 no-underline transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-[var(--shadow)]"
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-[var(--pill-primary-ink)] ${
                    p.tone === "accent" ? "bg-accent" : "bg-[var(--pulse)]"
                  }`}
                >
                  {p.mono}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-ink">{p.label}</span>
                  {p.sub && <span className="block truncate font-mono text-xs text-muted">{p.sub}</span>}
                </span>
                <span className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent">
                  ↗
                </span>
              </a>
            ))}
          </div>
        </div>

        <div className="mt-12 border-t border-line-soft pt-9">
          <h2 className="mb-5 text-xl font-medium">{t("research.publicationsLabel")}</h2>
          <ol className="flex flex-col gap-5">
            {(items ?? []).map((pub) => (
              <li key={pub.id} className="rounded-2xl bg-bg-raised p-5">
                <p className="font-medium text-ink">{pub.title}</p>
                <p className="mt-1.5 text-sm text-muted">{pub.authors}</p>
                <p className="mt-1 text-sm text-muted">
                  {pub.venue} · {pub.year}
                  {pub.citationCount ? ` · ${pub.citationCount}× cited` : ""}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </PageShell>
  );
}
