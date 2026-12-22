import { useRef } from "react";
import { Link } from "react-router-dom";
import { useLocale } from "../i18n/LocaleContext";
import { usePublications } from "../hooks/usePublications";
import { useParticleField } from "../hooks/useParticleField";
import { StatTile } from "./StatTile";

export function Hero() {
  const { t, locale } = useLocale();
  const { items: publications } = usePublications();
  const heroRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useParticleField(canvasRef, heroRef);

  return (
    <section id="hero" ref={heroRef} className="relative overflow-hidden py-10 sm:py-24 md:py-28">
      <canvas ref={canvasRef} className="pointer-events-none absolute -inset-x-[2%] -inset-y-[6%] h-[112%] w-[104%] will-change-transform" />
      <div className="relative z-10 mx-auto max-w-[1160px] px-5 sm:px-8">
        <div className="flex max-w-xl flex-col gap-4 sm:gap-6">
          <p className="text-[0.85rem] font-medium tracking-wide text-muted">{t("hero.eyebrow")}</p>
          <h1 className="text-balance text-4xl font-medium leading-[1.08] tracking-tight text-ink sm:text-5xl md:text-6xl">
            Saidmurod Hamdam
          </h1>
          <p
            className="prose-justify text-base leading-relaxed text-muted sm:text-lg [&_strong]:font-semibold [&_strong]:text-ink"
            dangerouslySetInnerHTML={{ __html: t("hero.lede") }}
          />
          <div className="mt-2 flex flex-wrap gap-3.5">
            <Link
              to={`/${locale}/contact`}
              className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-[var(--pill-primary-ink)] transition-all duration-[250ms] hover:-translate-y-0.5 hover:scale-[1.02] hover:opacity-90 hover:shadow-[var(--shadow),var(--glow)]"
            >
              {t("hero.ctaContact")}
            </Link>
            <Link
              to={`/${locale}/about`}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--pill-secondary-border)] bg-[var(--pill-secondary-bg)] px-6 py-3 font-medium text-ink transition-all duration-[250ms] hover:-translate-y-0.5 hover:scale-[1.02] hover:border-accent"
            >
              {t("nav.about")}
            </Link>
          </div>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-2.5 sm:mt-12 sm:flex sm:flex-wrap sm:gap-3.5">
          <StatTile target={5} suffix="+" label={t("stats.dev")} delay={0} />
          <StatTile target={2} suffix="+" label={t("stats.audit")} delay={0.08} />
          <StatTile target={70} suffix="+" label={t("stats.objects")} delay={0.16} />
          {/* API javob bermasa 0 emas, oxirgi ma'lum son ko'rinadi. */}
          <StatTile target={publications?.length || 3} label={t("stats.publications")} delay={0.24} />
        </div>
      </div>
    </section>
  );
}
