// Bitta blog yozuvini olish va uning ko'rishlar sonini hisoblash.
import { useEffect, useState } from "react";
import type { BlogPost } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";

type State =
  | { status: "loading" }
  | { status: "ready"; post: BlogPost }
  | { status: "notFound" }
  | { status: "error" };

// localStorage yopiq bo'lgan brauzerda ham bitta sessiyada ikki marta sanamaslik uchun.
const countedThisSession = new Set<string>();

// Belgi so'rovdan OLDIN, sinxron qo'yiladi: StrictMode effektni ikki marta
// ishga tushirsa ham ikkinchisi belgini ko'radi. `credentials` — API admin
// cookie'sini ko'rib, muallifning o'z o'qishini sanamasligi uchun.
function countView(slug: string) {
  const storageKey = `saidmurod:viewed:${slug}`;
  if (countedThisSession.has(slug)) return;
  try {
    if (window.localStorage.getItem(storageKey)) return;
    window.localStorage.setItem(storageKey, "1");
  } catch {
    // Storage yo'q bo'lsa sessiya ichidagi Set yetarli.
  }
  countedThisSession.add(slug);
  fetch(`${API_BASE_URL}/api/blog/${encodeURIComponent(slug)}/view`, { method: "POST", credentials: "include" })
    .then((res) => (res.ok ? undefined : Promise.reject(new Error("request failed"))))
    .catch(() => {
      // Sanalmay qoldi — keyingi ochilishda qayta urinsin.
      countedThisSession.delete(slug);
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // e'tiborsiz
      }
    });
}

// 404 va tarmoq xatosi ataylab ajratilgan: birinchisida yozuv yo'q (noindex),
// ikkinchisida o'quvchi qayta urinishi kerak.
export function useBlogPost(slug: string) {
  const [attempt, setAttempt] = useState(0);
  const key = `${slug}#${attempt}`;
  const [result, setResult] = useState<{ key: string; state: State }>({ key: "", state: { status: "loading" } });

  useEffect(() => {
    let cancelled = false;
    const done = (state: State) => {
      if (!cancelled) setResult({ key, state });
    };
    fetch(`${API_BASE_URL}/api/blog/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        if (res.status === 404) return done({ status: "notFound" });
        if (!res.ok) throw new Error("request failed");
        const body = (await res.json()) as { data: BlogPost };
        done({ status: "ready", post: body.data });
        if (!cancelled) countView(slug);
      })
      .catch(() => done({ status: "error" }));
    return () => {
      cancelled = true;
    };
  }, [slug, key]);

  const state: State = result.key === key ? result.state : { status: "loading" };
  return { state, retry: () => setAttempt((n) => n + 1) };
}
