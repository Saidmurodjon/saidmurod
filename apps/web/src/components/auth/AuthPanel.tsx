// Kirish kartasining chap (telefonda ustki) to'q paneli: saytning zarrachalar
// maydoni, sarlavha, uch fazali to'lqin va bosh sahifadagi statistika.
import { useRef } from "react";
import { useLocale } from "../../i18n/LocaleContext";
import { useTheme } from "../../theme/ThemeContext";
import { useCountUp } from "../../hooks/useCountUp";
import { useParticleField } from "../../hooks/useParticleField";

const PERIOD = 300;
const WAVE_HEIGHT = 120;
const PHASES = [0, 1, 2].map((phase) => {
  let path = "";
  for (let x = 0; x <= 3 * PERIOD; x += 6) {
    const y = WAVE_HEIGHT / 2 - 46 * Math.sin((2 * Math.PI * x) / PERIOD - (phase * 2 * Math.PI) / 3);
    path += `${x ? "L" : "M"}${x} ${y.toFixed(1)}`;
  }
  return path;
});

function ParticleBackdrop() {
  const areaRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useParticleField(canvasRef, areaRef);
  return (
    <div ref={areaRef} aria-hidden="true" className="absolute inset-0">
      <canvas ref={canvasRef} className="auth-field absolute left-0 top-0" />
    </div>
  );
}

function PanelStat({ target, suffix = "", label }: { target: number; suffix?: string; label: string }) {
  const { ref, value } = useCountUp(target);
  return (
    <div
      ref={(node) => {
        ref.current = node;
      }}
      className="auth-glass rounded-2xl px-3.5 py-3"
    >
      <b className="block font-mono text-2xl font-semibold tabular-nums">
        {value}
        {suffix}
      </b>
      <span className="text-[0.82rem] leading-snug">{label}</span>
    </div>
  );
}

export function AuthPanel() {
  const { t } = useLocale();
  const { theme } = useTheme();

  return (
    <aside className="auth-panel relative isolate flex h-52 min-w-0 flex-col justify-end overflow-hidden min-[861px]:h-auto">
      {/* key: harakat o'chirilganda maydon bir marta chiziladi, mavzu almashsa eski rangda qolmasin */}
      <ParticleBackdrop key={theme} />
      <div aria-hidden="true" className="auth-shade pointer-events-none absolute inset-0" />
      <div className="pointer-events-none relative flex flex-col gap-2.5 p-5 min-[861px]:gap-4 min-[861px]:p-10">
        <p className="auth-glass inline-flex items-center gap-2.5 self-start rounded-full px-3 py-1.5 text-sm font-semibold backdrop-blur-md">
          <i className="auth-dot h-2 w-2 rounded-full bg-[var(--phase-2)]" />
          {t("auth.panel.badge")}
        </p>
        <p className="text-balance text-xl font-semibold leading-tight tracking-tight min-[861px]:text-[2rem]">
          {t("auth.panel.title")}
        </p>
        <p className="prose-justify hidden max-w-[46ch] leading-relaxed min-[861px]:block">{t("auth.panel.text")}</p>
        <svg
          viewBox={`0 0 ${2 * PERIOD} ${WAVE_HEIGHT}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          className="h-8 w-full overflow-hidden min-[861px]:h-14"
        >
          <g className="auth-wave-flow">
            {PHASES.map((path, i) => (
              <path
                key={i}
                d={path}
                fill="none"
                stroke={`var(--phase-${i + 1})`}
                strokeWidth={2}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>
        </svg>
        {/* Qiymatlar va matnlar Hero.tsx dagi StatTile bilan bir xil: u yerda o'zgarsa, bu yerda ham yangilanadi. */}
        <div className="hidden grid-cols-3 gap-2.5 min-[861px]:grid">
          <PanelStat target={5} suffix="+" label={t("stats.dev")} />
          <PanelStat target={70} suffix="+" label={t("stats.objects")} />
          <PanelStat target={3} label={t("stats.publications")} />
        </div>
      </div>
    </aside>
  );
}
