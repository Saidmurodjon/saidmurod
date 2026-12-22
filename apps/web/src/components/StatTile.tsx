// Hero'dagi bitta raqam katagi.
import { useCountUp } from "../hooks/useCountUp";
import { useReveal } from "../hooks/useReveal";

export function StatTile({ target, suffix = "", label, delay = 0, className = "" }: { target: number; suffix?: string; label: string; delay?: number; className?: string }) {
  const { ref: countRef, value } = useCountUp(target);
  const { ref: revealRef, visible } = useReveal<HTMLDivElement>();

  return (
    <div
      ref={(node) => {
        revealRef.current = node;
        countRef.current = node;
      }}
      style={{ transitionDelay: `${delay}s` }}
      className={`${className} min-w-0 flex-1 rounded-2xl bg-bg-raised px-4 py-2.5 sm:min-w-40 sm:px-5 sm:py-4 transition-all duration-[350ms] hover:-translate-y-1 hover:shadow-[var(--shadow)] ${
        visible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
      }`}
    >
      <b className="block font-mono text-2xl font-semibold tabular-nums text-ink">
        {value}
        {suffix}
      </b>
      <span className="block text-[0.82rem] leading-snug text-muted">{label}</span>
    </div>
  );
}
