// Hero'dagi bitta raqam katagi.
import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useCountUp } from "../hooks/useCountUp";
import { useReveal } from "../hooks/useReveal";

/** Butun katak havola: raqam ortidagi tafsilotni (tajriba, yozuvlar, nashrlar) ochadi. */
export function StatTile({ target, to, suffix = "", label, delay = 0, className = "" }: { target: number; to: string; suffix?: string; label: string; delay?: number; className?: string }) {
  const { ref: countRef, value } = useCountUp(target);
  const { ref: revealRef, visible } = useReveal<HTMLAnchorElement>();

  return (
    <Link
      to={to}
      ref={(node) => {
        revealRef.current = node;
        countRef.current = node;
      }}
      style={{ transitionDelay: `${delay}s` }}
      className={`${className} group relative min-w-0 no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent flex-1 rounded-2xl bg-bg-raised px-4 py-2.5 sm:min-w-40 sm:px-5 sm:py-4 transition-all duration-[350ms] hover:-translate-y-1 hover:shadow-[var(--shadow)] ${
        visible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
      }`}
    >
      <b className="block font-mono text-2xl font-semibold tabular-nums text-ink">
        {value}
        {suffix}
      </b>
      <span className="block text-[0.82rem] leading-snug text-muted">{label}</span>
      <ChevronRight aria-hidden="true" className="absolute right-3 top-3.5 h-4 w-4 text-muted transition-all group-hover:translate-x-0.5 group-hover:text-accent sm:right-4 sm:top-5" />
    </Link>
  );
}
