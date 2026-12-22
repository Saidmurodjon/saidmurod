// Serverda qaysi kirish usullari yoqilganini aytadi. Tugmalar shu javobsiz
// chizilmaydi: sozlanmagan usul bosilsa odam xato sahifasiga tushardi.
import { useEffect, useState } from "react";
import type { AuthProviders } from "@saidmurod/shared";
import { authRequest } from "../components/auth/authApi";

const NONE: AuthProviders = { google: false, github: false, telegram: null };
// Sekin tarmoqda forma cheksiz kutib qolmasin: shu vaqtdan keyin email va parol ochiladi.
const MAX_WAIT_MS = 1200;

let cached: AuthProviders | null = null;

function parseProviders(data: unknown): AuthProviders {
  if (typeof data !== "object" || data === null) return NONE;
  const value = data as Record<string, unknown>;
  return {
    google: value.google === true,
    github: value.github === true,
    telegram: typeof value.telegram === "string" && value.telegram ? value.telegram : null,
  };
}

/** `settled` false bo'lguncha kirish kartasi yashirin turadi (tugmalar keyin sakrab chiqmasin). */
export function useAuthProviders() {
  const [providers, setProviders] = useState<AuthProviders>(cached ?? NONE);
  const [settled, setSettled] = useState(cached !== null);

  useEffect(() => {
    if (cached) return;
    let cancelled = false;
    const timer = window.setTimeout(() => setSettled(true), MAX_WAIT_MS);
    authRequest("GET", "/providers")
      .then((data) => {
        cached = parseProviders(data);
        if (!cancelled) setProviders(cached);
      })
      .catch(() => {
        // Email va parol bilan kirish qoladi; keyingi ochilishda qayta so'raladi.
      })
      .finally(() => {
        if (!cancelled) setSettled(true);
      });
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  return { providers, settled };
}
