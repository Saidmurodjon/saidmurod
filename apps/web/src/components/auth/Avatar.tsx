// Foydalanuvchi rasmi; rasm yo'q yoki yuklanmasa ism bosh harflari.
import { useState } from "react";
import type { AuthUser } from "@saidmurod/shared";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return [parts[0], parts.length > 1 ? parts[parts.length - 1] : undefined]
    .map((part) => (part ? [...part][0] : ""))
    .join("")
    .toUpperCase();
}

export function Avatar({ user, className }: { user: AuthUser; className: string }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const base = `shrink-0 rounded-full border border-line ${className}`;
  if (user.picture && user.picture !== failedUrl) {
    return (
      // no-referrer: Google rasm serveri boshqa saytdan kelgan so'rovni ba'zan rad etadi.
      <img src={user.picture} alt="" referrerPolicy="no-referrer" onError={() => setFailedUrl(user.picture)} className={`${base} object-cover`} />
    );
  }
  return (
    <span aria-hidden="true" className={`${base} grid place-items-center bg-[var(--pill-secondary-bg)] font-semibold text-accent`}>
      {initials(user.name)}
    </span>
  );
}
