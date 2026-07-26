import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useLocale } from "../i18n/LocaleContext";
import { useReveal } from "../hooks/useReveal";
import { PROFESSION_SLUGS } from "../data/professions";

function ProfessionCard({
  icon,
  title,
  desc,
  detailsLabel,
  to,
  delay,
}: {
  icon: ReactNode;
  title: string;
  desc: string;
  detailsLabel: string;
  to: string;
  delay: number;
}) {
  const { ref, visible } = useReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}s` }}
      className={`group flex flex-col gap-4 rounded-[20px] bg-bg-raised p-6 transition-all duration-[400ms] hover:-translate-y-1.5 hover:shadow-[var(--shadow)] ${
        visible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
      }`}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-bg shadow-[var(--shadow)] transition-transform duration-[400ms] group-hover:-rotate-6 group-hover:scale-110">
        {icon}
      </div>
      <h3 className="text-base font-medium text-ink">{title}</h3>
      <p className="grow text-[0.9rem] leading-relaxed text-muted">{desc}</p>
      <Link to={to} className="text-[0.85rem] font-medium text-accent no-underline">
        {detailsLabel} →
      </Link>
    </div>
  );
}

const iconProps = { viewBox: "0 0 24 24", className: "h-[19px] w-[19px] stroke-accent fill-none", strokeWidth: 1.7 };

export function Professions() {
  const { t, locale } = useLocale();
  const base = `/${locale}/professions`;

  return (
    <section id="professions" className="py-14 sm:py-20 md:py-24">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <div className="mb-9 flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="text-2xl font-medium sm:text-[2.2rem]">{t("professions.title")}</h2>
          <a href="#portfolio" className="text-sm font-medium text-accent no-underline">
            {t("professions.viewAll")} →
          </a>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ProfessionCard
            delay={0}
            detailsLabel={t("professions.details")}
            title={t("professions.developer.title")}
            desc={t("professions.developer.desc")}
            to={`${base}/${PROFESSION_SLUGS.developer}`}
            icon={
              <svg {...iconProps}>
                <path d="M8 9l-4 3 4 3M16 9l4 3-4 3M13 6l-2 12" />
              </svg>
            }
          />
          <ProfessionCard
            delay={0.08}
            detailsLabel={t("professions.details")}
            title={t("professions.energyAudit.title")}
            desc={t("professions.energyAudit.desc")}
            to={`${base}/${PROFESSION_SLUGS.energyAudit}`}
            icon={
              <svg {...iconProps}>
                <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
              </svg>
            }
          />
          <ProfessionCard
            delay={0.16}
            detailsLabel={t("professions.details")}
            title={t("professions.researcher.title")}
            desc={t("professions.researcher.desc")}
            to={`${base}/${PROFESSION_SLUGS.researcher}`}
            icon={
              <svg {...iconProps}>
                <path d="M4 19.5A2.5 2.5 0 016.5 17H20M4 19.5V6.5A2.5 2.5 0 016.5 4H20v15" />
              </svg>
            }
          />
          <ProfessionCard
            delay={0.24}
            detailsLabel={t("professions.details")}
            title={t("professions.dataScience.title")}
            desc={t("professions.dataScience.desc")}
            to={`${base}/${PROFESSION_SLUGS.dataScience}`}
            icon={
              <svg {...iconProps}>
                <circle cx="6" cy="18" r="2" />
                <circle cx="18" cy="6" r="2" />
                <circle cx="18" cy="18" r="2" />
                <path d="M8 18h8M7.4 16.6L16.6 7.4" />
              </svg>
            }
          />
        </div>
      </div>
    </section>
  );
}
