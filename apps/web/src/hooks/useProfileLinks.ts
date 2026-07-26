import { useEffect, useState } from "react";
import type { ProfileLink } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";

interface UseProfileLinksResult {
  links: ProfileLink[] | null;
  loading: boolean;
}

export function useProfileLinks(): UseProfileLinksResult {
  const [links, setLinks] = useState<ProfileLink[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE_URL}/api/research-links`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("request failed"))))
      .then((body: { data: ProfileLink[] }) => {
        if (!cancelled) setLinks(body.data);
      })
      .catch(() => {
        if (!cancelled) setLinks(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { links, loading };
}
