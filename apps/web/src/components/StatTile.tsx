import { useCountUp } from "../hooks/useCountUp";
import { useReveal } from "../hooks/useReveal";

export function StatTile({ target, suffix = "", label, delay = 0 }: { target: number; suffix?: string; label: string; delay?: number }) {
  const { ref: countRef, value } = useCountUp(target);
  const { ref: revealRef, visible } = useReveal<HTMLDivElement>();

  return (
    <div
      ref={(node) => {
        revealRef.current = node;
        countRef.current = node;
      }}
      style={{ transitionDelay: `${delay}s` }}
      className={`flex-1 min-w-40 rounded-2xl bg-bg-raised px-5 py-4 transition-all duration-[350ms] hover:-translate-y-1 hover:shadow-[var(--shadow)] ${
        visible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
      }`}
    >
      <b className="block font-mono text-2xl font-semibold tabular-nums text-ink">
        {value}
        {suffix}
      </b>
      <span className="text-[0.82rem] text-muted">{label}</span>
    </div>
  );
}
