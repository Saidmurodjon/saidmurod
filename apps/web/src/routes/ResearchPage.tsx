import { Link } from "react-router-dom";
import { PageShell } from "../components/PageShell";
import { Seo } from "../components/Seo";
import { useLocale } from "../i18n/LocaleContext";
import { usePublications } from "../hooks/usePublications";
import { useBlogPosts } from "../hooks/useBlogPosts";
import { useResearchProfile } from "../hooks/useResearchProfile";
import { useProfileLinks } from "../hooks/useProfileLinks";
import { useEducationStages } from "../hooks/useEducationStages";
import { useReveal } from "../hooks/useReveal";
import { profileLinkIcon } from "../data/profileLinkIcons";
import { categoryLabel, formatPostDate, hasCategory } from "../components/blog/format";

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

const BLOG_POST_COUNT = 4;

export function ResearchPage() {
  const { t, locale } = useLocale();
  const { items } = usePublications();
  const { posts } = useBlogPosts(BLOG_POST_COUNT);
  const { profile } = useResearchProfile(locale);
  const { links } = useProfileLinks();
  const { stages } = useEducationStages(locale);

  const intro = profile ? profile.intro : t("research.intro");

  const displayLinks =
    links && links.length > 0
      ? links.map((l) => ({ key: String(l.id), label: l.label, mono: l.mono, href: l.href, tone: l.tone, sub: l.sub ?? undefined }))
      : FALLBACK_LINKS;

  const displayStages =
    stages && stages.length > 0
      ? stages.map((s) => ({ key: s.slug, label: s.label, year: s.year, ongoing: s.ongoing, description: s.description }))
      : (["bachelor", "master", "phd"] as const).map((slug) => ({
          key: slug,
          label: t(`research.education.${slug}Label`),
          year: slug === "bachelor" ? "2023" : slug === "master" ? "2025" : null,
          ongoing: slug === "phd",
          description: t(`about.education.${slug}`),
        }));

  const { ref: eduRef, visible: eduVisible } = useReveal<HTMLDivElement>();

  return (
    <PageShell>
      <Seo title={t("seo.research.title")} description={t("seo.research.description")} path="/research" />
      <div className="mx-auto max-w-[860px] px-5 py-9 sm:px-8 sm:py-20">
        <h1 className="text-4xl font-medium tracking-tight text-ink sm:text-5xl">{t("research.title")}</h1>
        <p className="mt-4 prose-justify max-w-2xl text-base sm:mt-5 sm:text-lg leading-relaxed text-muted">{intro}</p>

        <div
          ref={eduRef}
          className={`mt-9 transition-all duration-700 ${eduVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
        >
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{t("research.educationLabel")}</h2>
          <ol className="flex flex-col border-l border-line-soft pl-5">
            {displayStages.map((stage, i) => {
              return (
                <li
                  key={stage.key}
                  style={eduVisible ? { animationDelay: `${i * 0.15}s` } : undefined}
                  className={`relative pb-6 last:pb-0 ${eduVisible ? "animate-fade-up" : "opacity-0"}`}
                >
                  <span
                    className={`absolute -left-[1.42rem] top-1 h-2.5 w-2.5 rounded-full ring-4 ring-bg ${
                      stage.ongoing ? "bg-[var(--pulse)] animate-pulse" : "bg-accent"
                    }`}
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-ink">{stage.label}</span>
                    {stage.year && <span className="font-mono text-xs tabular-nums text-muted">{stage.year}</span>}
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[0.7rem] font-medium ${
                        stage.ongoing ? "bg-bg-raised text-[var(--pulse)]" : "bg-[var(--pill-secondary-bg)] text-accent"
                      }`}
                    >
                      {stage.ongoing ? t("research.education.ongoing") : t("research.education.completed")}
                    </span>
                  </div>
                  <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">{stage.description}</p>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-8">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">{t("research.profilesLabel")}</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {displayLinks.map((p) => {
              const icon = profileLinkIcon(p.label);
              return (
              <a
                key={p.key}
                href={p.href}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-3 rounded-2xl border border-line-soft bg-bg-raised p-3.5 no-underline transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-[var(--shadow)]"
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-[var(--pill-primary-ink)] transition-transform duration-300 group-hover:scale-110 ${
                    p.tone === "accent" ? "bg-accent" : "bg-[var(--pulse)]"
                  }`}
                >
                  {icon ? (
                    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] stroke-current fill-none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                      {icon}
                    </svg>
                  ) : (
                    p.mono
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-ink">{p.label}</span>
                  {p.sub && <span className="block truncate font-mono text-xs text-muted">{p.sub}</span>}
                </span>
                <span className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent">
                  ↗
                </span>
              </a>
              );
            })}
          </div>
        </div>

        {/* Ro'yxat kelguncha bo'lim ekran bo'yi joy egallaydi: sahifa kalta bo'lsa
            #publications havolasi bu yergacha siljita olmay, yarim yo'lda qolardi. */}
        <div id="publications" className={`mt-12 scroll-mt-14 border-t border-line-soft pt-9 ${items ? "" : "min-h-dvh"}`}>
          <h2 className="mb-5 text-xl font-medium">{t("research.publicationsLabel")}</h2>
          <ol className="flex flex-col gap-5">
            {(items ?? []).map((pub) => (
              <li key={pub.id} className="rounded-2xl bg-bg-raised p-5">
                <p className="font-medium text-ink">
                  {pub.url ? (
                    <a href={pub.url} target="_blank" rel="noreferrer" className="text-ink no-underline hover:text-accent hover:underline">
                      {pub.title}
                    </a>
                  ) : (
                    pub.title
                  )}
                </p>
                <p className="mt-1.5 text-sm text-muted">{pub.authors}</p>
                <p className="mt-1 text-sm text-muted">
                  {[pub.venue, pub.year].filter(Boolean).join(" · ")}
                  {pub.citationCount ? ` · ${t("research.citations").replace("{n}", String(pub.citationCount))}` : ""}
                </p>
              </li>
            ))}
          </ol>
        </div>

        {/* Faqat so'nggi yozuvlar, matnning o'zi /blog da ochiladi. API
            ishlamay qolsa hook bo'sh ro'yxat qaytaradi va bo'lim butunlay
            chizilmaydi (bo'sh sarlavha osilib qolmasligi uchun). */}
        {posts && posts.length > 0 && (
          <div className="mt-12 border-t border-line-soft pt-9">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="text-xl font-medium">{t("research.blogLabel")}</h2>
              <Link
                to="/blog"
                className="text-sm font-medium text-accent no-underline transition-opacity hover:opacity-75"
              >
                {t("research.blogAll")} →
              </Link>
            </div>
            <ul className="flex flex-col gap-3">
              {posts.map((post) => (
                <li key={post.id}>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="group flex flex-col rounded-2xl border border-line-soft bg-bg-raised p-5 no-underline transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-[var(--shadow)]"
                  >
                    <span className="flex items-start justify-between gap-3">
                      <span className="font-medium text-ink">{post.title}</span>
                      <span className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent">
                        →
                      </span>
                    </span>
                    <span className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{post.excerpt}</span>
                    <span className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-muted">
                      {hasCategory(post.category) && (
                        <span className="rounded-full bg-[var(--pill-secondary-bg)] px-2.5 py-0.5 font-medium text-accent">
                          {categoryLabel(post.category, t)}
                        </span>
                      )}
                      {post.publishedAt && (
                        <time dateTime={post.publishedAt} className="font-mono tabular-nums">
                          {formatPostDate(post.publishedAt, locale)}
                        </time>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </PageShell>
  );
}
