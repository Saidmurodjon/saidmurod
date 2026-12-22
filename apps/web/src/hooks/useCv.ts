// Admin yuklagan CV haqida ma'lumot va fayl manzillari.
import { useEffect, useState } from "react";
import type { CvInfo } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";

// `v` yuklangan vaqt: CV almashtirilsa manzil ham o'zgaradi, brauzer eskisini ko'rsatmaydi.
export function cvFileUrl(cv: CvInfo, download = false) {
  return `${API_BASE_URL}/api/cv/file?v=${Date.parse(cv.uploadedAt)}${download ? "&download=1" : ""}`;
}

/** `cv`: undefined - yuklanyapti, null - CV qo'yilmagan. `failed` alohida: uzilishda "CV yo'q" deyilmasin. */
export function useCv() {
  const [cv, setCv] = useState<CvInfo | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE_URL}/api/cv`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("request failed"))))
      .then((body: { data: CvInfo | null }) => {
        if (!cancelled) setCv(body.data);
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
