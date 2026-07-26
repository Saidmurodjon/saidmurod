import { useEffect, useRef } from "react";
import { useLocale } from "../i18n/LocaleContext";

export function StatusBar() {
  const { t } = useLocale();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const readingRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const reading = readingRef.current;
    if (!canvas || !reading) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = window.devicePixelRatio || 1;

    canvas.style.width = "160px";
    canvas.style.height = "26px";
    canvas.width = 160 * dpr;
    canvas.height = 26 * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sw = canvas.width;
    const sh = canvas.height;
    const baseline = 230;
    const values = new Array(40).fill(baseline);

    function drawSpark() {
      const last = values[values.length - 1]!;
      const next = last + (Math.random() - 0.5) * 3 + (baseline - last) * 0.08;
      values.shift();
      values.push(next);

      ctx!.clearRect(0, 0, sw, sh);
      const accentColor = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
      const min = Math.min(...values);
      const max = Math.max(...values);
      const range = Math.max(max - min, 1);
      const stepX = sw / (values.length - 1);

      ctx!.beginPath();
      values.forEach((v, idx) => {
        const x = idx * stepX;
        const y = sh - ((v - min) / range) * (sh - 4) - 2;
        if (idx === 0) ctx!.moveTo(x, y);
        else ctx!.lineTo(x, y);
      });
      ctx!.strokeStyle = accentColor;
      ctx!.lineWidth = 1.4 * dpr;
      ctx!.stroke();
      ctx!.lineTo(sw, sh);
      ctx!.lineTo(0, sh);
      ctx!.closePath();
      ctx!.globalAlpha = 0.12;
      ctx!.fillStyle = accentColor;
      ctx!.fill();
      ctx!.globalAlpha = 1;

      const endY = sh - ((next - min) / range) * (sh - 4) - 2;
      ctx!.beginPath();
      ctx!.arc(sw, endY, 2.2 * dpr, 0, Math.PI * 2);
      ctx!.fillStyle = accentColor;
      ctx!.fill();

      reading!.textContent = `${next.toFixed(1)}V`;
    }

    drawSpark();
    const id = reduceMotion ? null : setInterval(drawSpark, 400);
    return () => {
      if (id) clearInterval(id);
    };
  }, []);

  return (
    <div className="border-y border-line-soft bg-bg-raised">
      <div className="mx-auto flex max-w-[1160px] flex-wrap items-center gap-7 px-5 py-2.5 font-mono text-xs text-muted sm:px-8">
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 animate-blink rounded-full bg-accent shadow-[var(--glow)]" />
          {t("status.active")}
        </span>
        <span className="flex items-center gap-1.5">
          {t("status.grid")} <b ref={readingRef} className="font-semibold text-ink tabular-nums" />
        </span>
        <canvas ref={canvasRef} className="block" />
        <span className="flex items-center gap-1.5">
          {t("status.uptime")} <b className="font-semibold text-ink">5+</b>
        </span>
      </div>
    </div>
  );
}
