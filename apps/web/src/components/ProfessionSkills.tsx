import { useState } from "react";
import { useLocale } from "../i18n/LocaleContext";
import { useProfessions } from "../hooks/useProfessions";

// Tab strip of professions (pill buttons, same visual language as the
// portfolio category filter) + an animated skill-chip grid below that swaps
// content when the active tab changes. Professions without any skills
// listed (e.g. Researcher, which shows a CTA instead) are left out of the tabs.
export function ProfessionSkills() {
  const { t, locale } = useLocale();
  const { professions } = useProfessions(locale);
  const withSkills = (professions ?? []).filter((p) => p.skills.length > 0);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);

  if (withSkills.length === 0) return null;
  const active = withSkills.find((p) => p.slug === activeSlug) ?? withSkills[0]!;

  return (
    <div className="mt-16 border-t border-line-soft pt-10">
      <h2 className="mb-5 text-xl font-medium text-ink">{t("portfolio.skillsTitle")}</h2>
      <div className="flex flex-wrap gap-2">
        {withSkills.map((p) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => setActiveSlug(p.slug)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              active.slug === p.slug ? "bg-accent text-[var(--pill-primary-ink)]" : "bg-bg-raised text-muted hover:text-ink"
            }`}
          >
            {p.title}
          </button>
        ))}
      </div>
      <div key={active.slug} className="animate-fade-up mt-5 flex flex-wrap gap-2">
        {active.skillsLabel && <span className="w-full text-sm font-medium text-muted">{active.skillsLabel}</span>}
        {active.skills.map((skill) => (
          <span key={skill} className="rounded-full bg-bg-raised px-3.5 py-1.5 text-sm text-muted">
            {skill}
          </span>
        ))}
      </div>
    </div>
  );
}
