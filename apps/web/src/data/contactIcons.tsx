import type { ReactNode } from "react";

// Fixed set of contact/social channel icons, selected by key from
// contact_channels.icon_key (admin picks one from this exact set via a
// <select> in AdminContactChannels.tsx — unlike skillIcon/profileLinkIcon
// there's no free-text keyword matching, since the channel types are known
// in advance). Most are simplified line-art marks matching the site's
// existing icon language; GitHub/LinkedIn are recognisable brand glyphs
// (filled, since a stroke rendering of the octocat silhouette doesn't read
// cleanly at icon size) used only to identify the outbound link.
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
  github: (
    <path
      fill="currentColor"
      stroke="none"
      d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.5v-1.75c-2.78.62-3.37-1.36-3.37-1.36-.46-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.9 1.56 2.36 1.11 2.94.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.7 0 0 .84-.28 2.75 1.05a9.4 9.4 0 015 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.4.2 2.44.1 2.7.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.8-4.57 5.06.36.32.68.94.68 1.9v2.82c0 .28.18.6.69.5A10.26 10.26 0 0022 12.25C22 6.58 17.52 2 12 2z"
    />
  ),
  linkedin: (
    <text x="12" y="16.5" textAnchor="middle" fontSize="11" fontWeight={700} fontFamily="ui-sans-serif, system-ui, sans-serif" fill="currentColor" stroke="none">
      in
    </text>
  ),
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" />
    </>
  ),
};

export const CONTACT_ICON_KEYS = Object.keys(CONTACT_ICON_PATHS);

export function contactIcon(key: string): ReactNode {
  return CONTACT_ICON_PATHS[key] ?? null;
}
