import type { ReactNode } from "react";

// Fixed icon set selectable from the admin profession form (see
// AdminProfessions.tsx). Shared between the home cards and the detail page
// so both render the same icon for a given profession.icon key.
export const PROFESSION_ICON_PATHS: Record<string, ReactNode> = {
  code: <path d="M8 9l-4 3 4 3M16 9l4 3-4 3M13 6l-2 12" />,
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />,
  book: <path d="M4 19.5A2.5 2.5 0 016.5 17H20M4 19.5V6.5A2.5 2.5 0 016.5 4H20v15" />,
  chart: (
    <>
      <circle cx="6" cy="18" r="2" />
      <circle cx="18" cy="6" r="2" />
      <circle cx="18" cy="18" r="2" />
      <path d="M8 18h8M7.4 16.6L16.6 7.4" />
    </>
  ),
  briefcase: <path d="M3 7h18v13H3V7zM8 7V5a2 2 0 012-2h4a2 2 0 012 2v2" />,
};

export const PROFESSION_ICON_KEYS = Object.keys(PROFESSION_ICON_PATHS);

export function professionIconPath(icon: string): ReactNode {
  return PROFESSION_ICON_PATHS[icon] ?? PROFESSION_ICON_PATHS.briefcase;
}
