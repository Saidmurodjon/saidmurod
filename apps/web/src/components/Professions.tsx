// Bosh sahifadagi yo'nalishlar kartalari.
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useLocale } from "../i18n/LocaleContext";
import { useReveal } from "../hooks/useReveal";
import { useProfessions } from "../hooks/useProfessions";
import { professionIconPath } from "../data/professionIcons";

// Butun karta havola: telefonda kichik "Batafsil" yozuvini mo'ljallab bosish noqulay edi.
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
  const { ref, visible } = useReveal<HTMLAnchorElement>();
  return (
    <Link
      to={to}
      ref={ref}
      style={{ transitionDelay: `${delay}s` }}
      className={`group grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-2 no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent rounded-[20px] bg-bg-raised p-4 sm:flex sm:flex-col sm:items-stretch sm:gap-4 sm:p-6 transition-all duration-[400ms] hover:-translate-y-1.5 hover:shadow-[var(--shadow)] ${
        visible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
      }`}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-bg shadow-[var(--shadow)] transition-transform duration-[400ms] group-hover:-rotate-6 group-hover:scale-110">
        {icon}
      </div>
      <h3 className="text-base font-medium text-ink">{title}</h3>
      <ChevronRight aria-hidden="true" className="h-[18px] w-[18px] text-muted sm:hidden" />
      <p className="col-span-3 grow text-[0.9rem] leading-relaxed text-muted">{desc}</p>
      <span className="hidden text-[0.85rem] font-medium text-accent sm:block">{detailsLabel} →</span>
    </Link>
  );
}

const iconProps = { viewBox: "0 0 24 24", className: "h-[19px] w-[19px] stroke-accent fill-none", strokeWidth: 1.7 };

// Static content shown until /api/professions has published rows so
// the section never renders empty.
const FALLBACK_KEYS = ["developer", "energyAudit", "researcher", "dataScience"] as const;
const FALLBACK_ICON: Record<(typeof FALLBACK_KEYS)[number], string> = {
  developer: "code",
  energyAudit: "bolt",
  researcher: "book",
  dataScience: "chart",
};
const FALLBACK_SLUG: Record<(typeof FALLBACK_KEYS)[number], string> = {
  developer: "developer",
  energyAudit: "energy-audit",
  researcher: "researcher",
  dataScience: "data-science",
};

export function Professions() {
  const { t, locale } = useLocale();
  const { professions } = useProfessions(locale);
  const base = `/${locale}/professions`;

  const items =
    professions && professions.length > 0
      ? professions.map((p, i) => ({
          key: p.slug,
          delay: i * 0.08,
          title: p.title,
          desc: p.shortDescription,
          to: `${base}/${p.slug}`,
          icon: professionIconPath(p.icon),
        }))
      : FALLBACK_KEYS.map((key, i) => ({
          key,
          delay: i * 0.08,
          title: t(`professions.${key}.title`),
          desc: t(`professions.${key}.desc`),
          to: `${base}/${FALLBACK_SLUG[key]}`,
          icon: professionIconPath(FALLBACK_ICON[key]),
        }));

  return (
    <section id="professions" className="scroll-mt-14 py-7 sm:py-12">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <h2 className="mb-4 text-2xl sm:mb-7 font-medium sm:text-[2.2rem]">{t("professions.title")}</h2>
        <div className={`grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 ${items.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
          {items.map((item) => (
            <ProfessionCard
              key={item.key}
              delay={item.delay}
              detailsLabel={t("professions.details")}
              title={item.title}
              desc={item.desc}
              to={item.to}
              icon={<svg {...iconProps}>{item.icon}</svg>}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
