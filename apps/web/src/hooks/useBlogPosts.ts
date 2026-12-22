// Chop etilgan blog yozuvlari ro'yxati (/blog, post sahifasi va /research).
import { useEffect, useState } from "react";
import type { BlogPostSummary } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";

interface BlogFilters {
  category?: string;
  q?: string;
  sort?: "newest" | "popular";
}

interface Result {
  key: string;
  posts: BlogPostSummary[] | null;
  total: number;
  error: boolean;
}

// Yangi so'rov ketayotganda eski ro'yxat saqlanadi, aks holda "yana ko'rsatish"
// yoki qidiruvda sahifa har safar bo'shab, sakrab ketardi. `loading` alohida
// holat emas: javob hozirgi so'rovga tegishli bo'lmasa — hali yuklanmoqda.
export function useBlogPosts(limit: number, { category, q, sort }: BlogFilters = {}) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result>({ key: "", posts: null, total: 0, error: false });

  const params = new URLSearchParams({ limit: String(limit) });
  if (category) params.set("category", category);
  if (q) params.set("q", q);
  if (sort) params.set("sort", sort);
  const query = params.toString();
  const key = `${query}#${attempt}`;

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE_URL}/api/blog?${query}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("request failed"))))
      .then((body: { data: { posts: BlogPostSummary[]; total: number } }) => {
        if (!cancelled) setResult({ key, posts: body.data.posts, total: body.data.total, error: false });
      })
      .catch(() => {
        if (!cancelled) setResult((prev) => ({ ...prev, key, error: true }));
      });
    return () => {
      cancelled = true;
    };
  }, [query, key]);

  const loading = result.key !== key;
  return {
    posts: result.posts,
    total: result.total,
    loading,
    error: !loading && result.error,
    retry: () => setAttempt((n) => n + 1),
  };
}
