import { useEffect, useState } from "react";
import type { Locale, Profession } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";

interface UseProfessionsResult {
  professions: Profession[] | null;
  loading: boolean;
}

// Mirrors usePortfolio.ts: calls the real API and lets the caller decide
// what to render while it's null (loading, or the API isn't seeded yet).
// `locale` picks which language the API resolves title/description/etc to.
export function useProfessions(locale: Locale): UseProfessionsResult {
  const [professions, setProfessions] = useState<Profession[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`${API_BASE_URL}/api/professions?locale=${locale}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("request failed"))))
      .then((body: { data: Profession[] }) => {
        if (!cancelled) setProfessions(body.data);
      })
      .catch(() => {
        if (!cancelled) setProfessions(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  return { professions, loading };
}
