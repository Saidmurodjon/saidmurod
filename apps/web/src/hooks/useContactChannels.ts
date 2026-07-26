import { useEffect, useState } from "react";
import type { ContactChannel } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";

interface UseContactChannelsResult {
  channels: ContactChannel[] | null;
  loading: boolean;
}

// Same fetch-with-fallback shape as useProfileLinks.ts — the caller decides
// what to render while channels is null (loading, or the API isn't seeded).
export function useContactChannels(): UseContactChannelsResult {
  const [channels, setChannels] = useState<ContactChannel[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/contact-channels`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("request failed"))))
      .then((body: { data: ContactChannel[] }) => setChannels(body.data))
      .catch(() => setChannels(null))
      .finally(() => setLoading(false));
  }, []);

  return { channels, loading };
}
