import type { Profession } from "@saidmurod/shared";
import { useLocale } from "../i18n/LocaleContext";
import { skillIcon } from "../data/skillIcons";

// Shows the active profession's skills below the portfolio grid. Follows
// whichever profession is already selected via the filter pills above —
// no separate selector of its own. Renders nothing for "All" or a
// profession with no skills listed (e.g. Researcher, which has a CTA instead).
export function ProfessionSkills({ profession }: { profession: Profession | null }) {
  const { t } = useLocale();

  if (!profession || profession.skills.length === 0) return null;

  return (
    <div key={profession.slug} className="animate-fade-up mt-16 border-t border-line-soft pt-10">
      <h2 className="mb-5 text-xl font-medium text-ink">{t("portfolio.skillsTitle")}</h2>
      {profession.skillsLabel && <p className="mb-3 text-sm font-medium text-muted">{profession.skillsLabel}</p>}
      <div className="flex flex-wrap gap-2.5">
        {profession.skills.map((skill, i) => (
          <div
            key={skill}
            style={{ animationDelay: `${i * 0.05}s` }}
            className="animate-fade-up group flex items-center gap-2 rounded-full bg-bg-raised py-1.5 pl-1.5 pr-3.5 text-sm text-muted transition-all duration-300 hover:-translate-y-1 hover:bg-bg hover:text-ink hover:shadow-[var(--shadow)]"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-bg shadow-[var(--shadow)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 stroke-accent fill-none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                {skillIcon(skill)}
              </svg>
            </span>
            {skill}
          </div>
        ))}
      </div>
    </div>
  );
}
