// CV holati va fayl manzillari. CV ochiq emas: egasi so'rovga javoban yuborgan
// havoladagi `access` kaliti bo'lmasa, server faylni bermaydi.
import { useEffect, useState } from "react";
import type { CvInfo, CvOpenResult } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";

export function cvFileUrl(access: string, download = false) {
  return `${API_BASE_URL}/api/cv/file?access=${encodeURIComponent(access)}${download ? "&download=1" : ""}`;
}

async function readData<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error("request failed");
  const body: { data: T } = await res.json();
  return body.data;
}

/** `cv`: undefined - yuklanyapti, null - CV qo'yilmagan. `failed` alohida: uzilishda "CV yo'q" deyilmasin. */
export function useCv() {
  const [cv, setCv] = useState<CvInfo | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE_URL}/api/cv`)
      .then((res) => readData<CvInfo | null>(res))
      .then((data) => {
        if (!cancelled) setCv(data);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { cv, failed, setCv };
}

/**
 * Havolani shu brauzerda ochadi. Javob: undefined - kutilyapti, null - kalitsiz kirilgan.
 * Server brauzerni cookie bilan eslab qoladi, havola cheklangan sondagi qurilmada ishlaydi.
 */
export function useCvLink(access: string) {
  const [link, setLink] = useState<{ access: string; result: CvOpenResult | "failed" } | null>(null);

  useEffect(() => {
    if (!access) return;
    let cancelled = false;
    fetch(`${API_BASE_URL}/api/cv/open`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ access }),
    })
      .then((res) => readData<CvOpenResult>(res))
      .catch(() => "failed" as const)
      .then((result) => {
        if (!cancelled) setLink({ access, result });
      });
    return () => {
      cancelled = true;
    };
  }, [access]);

  if (!access) return null;
  return link?.access === access ? link.result : undefined;
}
