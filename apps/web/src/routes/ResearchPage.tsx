import { PageShell } from "../components/PageShell";
import { useLocale } from "../i18n/LocaleContext";
import { usePublications } from "../hooks/usePublications";

const PROFILE_LINKS = [
  { label: "Google Scholar", href: "https://scholar.google.com/citations?user=BaANHkUAAAAJ&hl=en" },
  { label: "ORCID", href: "https://orcid.org/0009-0001-5136-5830" },
  { label: "Scopus", href: "https://www.scopus.com/authid/detail.uri?authorId=59227849800" },
  { label: "Web of Science", href: "https://www.webofscience.com/wos/author/record/QQC-3251-2026" },
];

export function ResearchPage() {
  const { t } = useLocale();
  const { items } = usePublications();
  const interests = t("research.interests").split("|");

  return (
    <PageShell>
      <div className="mx-auto max-w-[860px] px-5 py-16 sm:px-8 sm:py-20">
        <h1 className="text-4xl font-medium tracking-tight text-ink sm:text-5xl">{t("research.title")}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{t("research.intro")}</p>

        <div className="mt-9 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{t("research.affiliationLabel")}</h2>
            <p className="text-sm leading-relaxed text-ink">{t("research.affiliation")}</p>
          </div>
          <div>
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{t("research.statsLabel")}</h2>
            <p className="text-sm text-ink">
              <b className="font-mono tabular-nums text-accent">6</b> {t("research.citations")}
              {" · "}
              <b className="font-mono tabular-nums text-accent">2</b> {t("research.hIndex")}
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

        <div className="mt-8">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{t("research.profilesLabel")}</h2>
          <div className="flex flex-wrap gap-3">
            {PROFILE_LINKS.map((p) => (
              <a
                key={p.label}
                href={p.href}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-line-soft px-4 py-2 text-sm font-medium text-ink no-underline hover:border-accent hover:text-accent"
              >
                {p.label}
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
