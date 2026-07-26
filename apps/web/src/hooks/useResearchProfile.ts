import { useEffect, useState } from "react";
import type { Locale, ResearchProfile } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";

interface UseResearchProfileResult {
  profile: ResearchProfile | null;
  loading: boolean;
}

// Same fetch-with-fallback shape as useProfessions.ts — the caller decides
// what to render while profile is null (loading, or the API isn't seeded).
export function useResearchProfile(locale: Locale): UseResearchProfileResult {
  const [profile, setProfile] = useState<ResearchProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`${API_BASE_URL}/api/research-profile?locale=${locale}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("request failed"))))
      .then((body: { data: ResearchProfile }) => {
        if (!cancelled) setProfile(body.data);
      })
      .catch(() => {
        if (!cancelled) setProfile(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  return { profile, loading };
}
