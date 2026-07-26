import type { ReactNode } from "react";

// Best-effort icon for a free-text skill name (admin-entered, so it isn't a
// fixed enum) — matched by keyword, not exact name, so it keeps working as
// new skills are typed in. Falls back to a generic "spark" glyph for
// anything unrecognised (e.g. energy-audit or research skills).
const SKILL_ICON_RULES: { keywords: string[]; icon: ReactNode }[] = [
  {
    keywords: ["react"],
    icon: <path d="M12 15a3 3 0 100-6 3 3 0 000 6z M12 4c4 0 8 3.6 8 8s-4 8-8 8-8-3.6-8-8 4-8 8-8z" />,
  },
  {
    keywords: ["javascript", "typescript", "python", "java", "kotlin", "node", "php", "dart"],
    icon: <path d="M8 9l-4 3 4 3M16 9l4 3-4 3M13 6l-2 12" />,
  },
  {
    keywords: ["mongo", "postgres", "sql", "database", "db"],
    icon: (
      <>
        <ellipse cx="12" cy="6" rx="7" ry="3" />
        <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
      </>
    ),
  },
  {
    keywords: ["express", "rest", "api", "backend", "server"],
    icon: <path d="M4 12h16M4 12l4-4M4 12l4 4M20 12l-4-4M20 12l-4 4" />,
  },
  {
    keywords: ["tailwind", "bootstrap", "css", "html", "ui"],
    icon: <path d="M3 4h18M3 4l2 16 7 2 7-2 2-16M8 8h8l-.5 8-3.5 1-3.5-1L8 13" />,
  },
  {
    keywords: ["flutter", "mobile", "android", "ios"],
    icon: (
      <>
        <rect x="7" y="2" width="10" height="20" rx="2" />
        <path d="M11 18h2" />
      </>
    ),
  },
  {
    keywords: ["telegram", "telegraf", "bot", "chat"],
    icon: <path d="M21 3L3 10.5l6.5 2.5M21 3l-3.5 17-8-7.5M21 3L9.5 13" />,
  },
  {
    keywords: ["machine learning", "deep learning", "ai", "artificial", "model"],
    icon: (
      <>
        <circle cx="6" cy="6" r="2" />
        <circle cx="18" cy="6" r="2" />
        <circle cx="12" cy="18" r="2" />
        <path d="M7.6 7.2L11 16.4M16.4 7.2L13 16.4M8 6h8" />
      </>
    ),
  },
  {
    keywords: ["data", "analysis", "tahlil", "анализ", "pandas", "vizual"],
    icon: <path d="M4 20V10M10 20V4M16 20v-7M4 20h16" />,
  },
  {
    keywords: ["energ", "audit", "termo", "thermal", "balans", "баланс"],
    icon: <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />,
  },
];

const FALLBACK_ICON: ReactNode = <path d="M12 3v3M12 18v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M3 12h3M18 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />;

export function skillIcon(name: string): ReactNode {
  const normalized = name.toLowerCase();
  const rule = SKILL_ICON_RULES.find((r) => r.keywords.some((k) => normalized.includes(k)));
  return rule?.icon ?? FALLBACK_ICON;
}
