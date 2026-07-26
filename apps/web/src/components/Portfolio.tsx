import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useLocale } from "../i18n/LocaleContext";
import { useReveal } from "../hooks/useReveal";
import { usePortfolio } from "../hooks/usePortfolio";

function PortfolioCard({ icon, title, desc, tags, delay }: { icon: ReactNode; title: string; desc: string; tags: string[]; delay: number }) {
  const { ref, visible } = useReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}s` }}
      className={`group flex flex-col gap-3.5 rounded-[20px] bg-bg-raised p-[1.4rem] transition-all duration-[400ms] hover:-translate-y-1.5 hover:shadow-[var(--shadow)] ${
        visible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
      }`}
    >
      <div className="flex h-[108px] items-center justify-center rounded-2xl bg-bg shadow-[var(--shadow)]">
        <span className="transition-transform duration-500 group-hover:scale-[1.15]">{icon}</span>
      </div>
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      <p className="text-[0.87rem] leading-relaxed text-muted">{desc}</p>
      <div className="flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <span key={tag} className="rounded-full bg-bg px-2.5 py-1 font-mono text-xs text-muted">
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}

const iconProps = { viewBox: "0 0 24 24", strokeWidth: 1.7, className: "h-[26px] w-[26px] stroke-accent fill-none" };

// Curated, real GitHub projects (see SAHIFALAR.md 3.1) shown until the
// portfolio_items table is seeded and /api/portfolio returns published rows.
const FALLBACK_ITEMS = [
  {
    key: "mediaBot",
    tags: ["Node.js", "Express", "Telegraf"],
    icon: (
      <svg {...iconProps}>
        <path d="M12 2a10 10 0 100 20 10 10 0 000-20zM8 12l3 3 5-6" />
      </svg>
    ),
  },
  {
    key: "restaurant",
    tags: ["Python", "Pandas", "SQL"],
    icon: (
      <svg {...iconProps}>
        <path d="M4 19V9M10 19V5M16 19v-7M22 19H2" />
      </svg>
    ),
  },
  {
    key: "energyAuditor",
    tags: ["TypeScript"],
    icon: (
      <svg {...iconProps}>
        <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
      </svg>
    ),
  },
] as const;

export function Portfolio() {
  const { t, locale } = useLocale();
  const { items: allItems } = usePortfolio();
  const items = allItems ? allItems.filter((item) => item.isFeatured) : null;

  return (
    <section id="portfolio" className="py-14 sm:py-20 md:py-24">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <div className="mb-9 flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="text-2xl font-medium sm:text-[2.2rem]">{t("portfolio.title")}</h2>
          <Link to={`/${locale}/portfolio`} className="text-sm font-medium text-accent no-underline">
            {t("portfolio.viewAll")} →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-[1.15rem] sm:grid-cols-2 lg:grid-cols-3">
          {items && items.length > 0
            ? items.map((item, i) => (
                <PortfolioCard
                  key={item.id}
                  delay={i * 0.1}
                  icon={FALLBACK_ITEMS[i % FALLBACK_ITEMS.length]!.icon}
                  title={item.title}
                  desc={item.description}
                  tags={item.techStack}
                />
              ))
            : FALLBACK_ITEMS.map((entry, i) => (
                <PortfolioCard
                  key={entry.key}
                  delay={i * 0.1}
                  icon={entry.icon}
                  title={t(`portfolio.${entry.key}.title`)}
                  desc={t(`portfolio.${entry.key}.desc`)}
                  tags={[...entry.tags]}
                />
              ))}
        </div>
      </div>
    </section>
  );
}
