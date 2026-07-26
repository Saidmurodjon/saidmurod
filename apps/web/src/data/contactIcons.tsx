import type { ReactNode } from "react";

// Fixed set of contact/social channel icons — unlike skillIcon/profileLinkIcon
// these aren't matched against free text (the channels are hardcoded in
// Footer.tsx/ContactPage.tsx, not admin-entered), so a plain keyed record is
// enough. Simplified line-art marks in the site's existing icon language,
// not literal brand logos.
export const CONTACT_ICON_PATHS: Record<string, ReactNode> = {
  email: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </>
  ),
  phone: (
    <path d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11 11 0 003.5.56 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1 11 11 0 00.56 3.5 1 1 0 01-.25 1l-2.2 2.3z" />
  ),
  telegram: <path d="M21 3L3 10.5l6.5 2.5M21 3l-3.5 17-8-7.5M21 3L9.5 13" />,
  github: <path d="M8 9l-4 3 4 3M16 9l4 3-4 3M13 6l-2 12" />,
  linkedin: (
    <>
      <circle cx="12" cy="8" r="3" />
      <path d="M5 20c0-4 3-6 7-6s7 2 7 6" />
    </>
  ),
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" />
    </>
  ),
};

export function contactIcon(key: string): ReactNode {
  return CONTACT_ICON_PATHS[key] ?? null;
}
