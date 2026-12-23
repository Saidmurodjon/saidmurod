// CV holati va fayl manzillari. CV ochiq emas: egasi so'rovga javoban yuborgan
// havoladagi `access` kaliti bo'lmasa, server faylni bermaydi.
import { useEffect, useState } from "react";
import type { CvStatus } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";

export function cvFileUrl(access: string, download = false) {
  return `${API_BASE_URL}/api/cv/file?access=${encodeURIComponent(access)}${download ? "&download=1" : ""}`;
}

/** `cv`: undefined - yuklanyapti, null - CV qo'yilmagan. `failed` alohida: uzilishda "CV yo'q" deyilmasin. */
export function useCv(access = "") {
  const [cv, setCv] = useState<CvStatus | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE_URL}/api/cv?access=${encodeURIComponent(access)}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("request failed"))))
      .then((body: { data: CvStatus | null }) => {
        if (!cancelled) setCv(body.data);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [access]);

  return { cv, failed, setCv };
}
