import type { Profession } from "@saidmurod/shared";
import { useLocale } from "../i18n/LocaleContext";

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
      <div className="flex flex-wrap gap-2">
        {profession.skillsLabel && <span className="w-full text-sm font-medium text-muted">{profession.skillsLabel}</span>}
        {profession.skills.map((skill) => (
          <span key={skill} className="rounded-full bg-bg-raised px-3.5 py-1.5 text-sm text-muted">
            {skill}
          </span>
        ))}
      </div>
    </div>
  );
}
