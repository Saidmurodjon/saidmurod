import type { ReactNode } from "react";

// Best-effort icon for a research profile link, matched by keyword against
// the free-text label (admin-entered, not a fixed enum — see
// research_profile_links) rather than exact name. Simplified line-art marks
// in the site's existing monochrome icon language (not literal brand
// logos), not exact trademark reproductions. Falls back to the link's
// `mono` letters (e.g. "GS") when the label doesn't match anything known.
const PROFILE_LINK_ICON_RULES: { keywords: string[]; icon: ReactNode }[] = [
  {
    // Google Scholar — graduation cap.
    keywords: ["scholar"],
    icon: (
      <>
        <path d="M12 3L2 8l10 5 10-5-10-5z" />
        <path d="M6 10.5V16c0 1.5 2.5 3 6 3s6-1.5 6-3v-5.5" />
      </>
    ),
  },
  {
    // ORCID — circle with a stylised "iD".
    keywords: ["orcid"],
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M9 9.5v6M9 7.8v.01M12.5 9.5H14a2.5 2.5 0 010 5h-1.5v-5z" />
      </>
    ),
  },
  {
    // Scopus — indexed document with a search glass.
    keywords: ["scopus"],
    icon: (
      <>
        <path d="M6 3h8l4 4v14H6z" />
        <circle cx="11.5" cy="14.5" r="2.5" />
        <path d="M13.5 16.5L16 19" />
      </>
    ),
  },
  {
    // Web of Science — citation network.
    keywords: ["web of science", "wos", "clarivate"],
    icon: (
      <>
        <circle cx="6" cy="6" r="2" />
        <circle cx="18" cy="6" r="2" />
        <circle cx="12" cy="18" r="2" />
        <path d="M7.4 7.2L11 16.4M16.6 7.2L13 16.4M8 6h8" />
      </>
    ),
  },
];

export function profileLinkIcon(label: string): ReactNode | null {
  const normalized = label.toLowerCase();
  const rule = PROFILE_LINK_ICON_RULES.find((r) => r.keywords.some((k) => normalized.includes(k)));
  return rule?.icon ?? null;
}
