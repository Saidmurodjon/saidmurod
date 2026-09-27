import { useEffect, useState } from "react";
import type { PortfolioItem } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";

interface UsePortfolioResult {
  items: PortfolioItem[] | null;
  loading: boolean;
}

// Calls the real API; the API itself falls back to an error until the D1 database is
// migrated and seeded (see STRUKTURA.md 7 / SAHIFALAR.md). Home.tsx uses
// a small static fallback list while this resolves, so the page never
// waits on the database to render its first paint.
export function usePortfolio(): UsePortfolioResult {
  const [items, setItems] = useState<PortfolioItem[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE_URL}/api/portfolio`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("request failed"))))
      .then((body: { data: PortfolioItem[] }) => {
        if (!cancelled) setItems(body.data);
      })
      .catch(() => {
        if (!cancelled) setItems(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { items, loading };
}
