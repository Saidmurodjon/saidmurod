import { useEffect, useState } from "react";
import type { Publication } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";

export function usePublications() {
  const [items, setItems] = useState<Publication[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE_URL}/api/publications`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("request failed"))))
      .then((body: { data: Publication[] }) => {
        if (!cancelled) setItems(body.data);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { items };
}
