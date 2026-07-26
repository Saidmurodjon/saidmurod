import { useEffect, useState } from "react";
import type { Locale, Profession } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";

interface UseProfessionResult {
  profession: Profession | null;
  loading: boolean;
}

// Fetches a single published profession by slug for the detail page,
// resolved to the given locale.
export function useProfession(slug: string, locale: Locale): UseProfessionResult {
  const [profession, setProfession] = useState<Profession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`${API_BASE_URL}/api/professions/${slug}?locale=${locale}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("request failed"))))
      .then((body: { data: Profession }) => {
        if (!cancelled) setProfession(body.data);
      })
      .catch(() => {
        if (!cancelled) setProfession(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug, locale]);

  return { profession, loading };
}
