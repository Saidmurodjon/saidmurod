// Bosh sahifaning birinchi ekrani: ism, qisqa tanishtiruv, asosiy tugmalar va raqamlar.
import { useRef } from "react";
import { Link } from "react-router-dom";
import { useLocale } from "../i18n/LocaleContext";
import { useParticleField } from "../hooks/useParticleField";
import { StatTile } from "./StatTile";
import { holidayPhase, isWinter } from "../lib/season";

// Zarrachalar matnni o'qishga xalaqit bermasligi kerak: keng ekranda ular faqat matnsiz
// o'ng tomonda ko'rinadi, torroq ekranda bo'sh joy yo'q, shuning uchun xiralashadi.
export function Hero({ postCount, publicationCount }: { postCount?: number; publicationCount?: number }) {
  const { t, locale } = useLocale();
  const heroRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const now = new Date();
  const phase = holidayPhase(now);
  useParticleField(canvasRef, heroRef, isWinter(now));

  return (
    <section id="hero" ref={heroRef} className="relative overflow-hidden py-7 sm:py-16 lg:py-20">
      <canvas ref={canvasRef} className="pointer-events-none absolute -inset-x-[2%] -inset-y-[6%] h-[112%] w-[104%] opacity-25 will-change-transform lg:opacity-100 lg:mask-l-from-28% lg:mask-l-to-42%" />
      <div className="relative z-10 mx-auto max-w-[1160px] px-5 sm:px-8">
        <div className="flex max-w-xl flex-col gap-3.5 sm:gap-6">
          <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-muted sm:text-[0.85rem] sm:tracking-wide">
            {t("hero.eyebrow")}
            {phase && (
              <span className="text-pulse">
                {phase === "eve" ? t("hero.holidayEve") : t("hero.holidayNewYear").replace("{year}", String(now.getFullYear()))}
              </span>
            )}
          </p>
          <h1 className="text-balance text-4xl font-medium leading-[1.08] tracking-tight text-ink sm:text-5xl md:text-6xl">
            Saidmurod Hamdam
          </h1>
          <p
            className="prose-justify text-base leading-relaxed text-muted sm:text-lg [&_strong]:font-semibold [&_strong]:text-ink"
            dangerouslySetInnerHTML={{ __html: t("hero.lede") }}
          />
          <div className="mt-1 flex flex-wrap gap-3 sm:mt-2">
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
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-12 sm:gap-3.5 lg:flex">
          {/* Telefon va planshetda ikki ustunni egallaydi: besh katakdan biri yolg'iz qolib ketmasin. */}
          <StatTile to={`/${locale}/about#timeline`} target={7} suffix="+" label={t("stats.energy")} className="col-span-2" />
          <StatTile to={`/${locale}/professions/developer`} target={5} suffix="+" label={t("stats.dev")} delay={0.04} />
          <StatTile to={`/${locale}/professions/energy-audit`} target={2} suffix="+" label={t("stats.audit")} delay={0.08} />
          {/* API javob bermasa 0 emas, oxirgi ma'lum son ko'rinadi. */}
          <StatTile to="/blog" target={postCount || 6} label={t("stats.posts")} delay={0.16} />
          <StatTile to={`/${locale}/research#publications`} target={publicationCount || 3} label={t("stats.publications")} delay={0.24} />
        </div>
      </div>
    </section>
  );
}
