import { useEffect, useState } from "react";
import type { EducationStage, Locale } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";

interface UseEducationStagesResult {
  stages: EducationStage[] | null;
  loading: boolean;
}

export function useEducationStages(locale: Locale): UseEducationStagesResult {
  const [stages, setStages] = useState<EducationStage[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`${API_BASE_URL}/api/education-stages?locale=${locale}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("request failed"))))
      .then((body: { data: EducationStage[] }) => {
        if (!cancelled) setStages(body.data);
      })
      .catch(() => {
        if (!cancelled) setStages(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  return { stages, loading };
}
