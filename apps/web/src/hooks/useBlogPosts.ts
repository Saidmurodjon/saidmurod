import { useEffect, useState } from "react";
import type { BlogPostSummary } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";

// So'nggi blog postlarini oladi (/research sahifasidagi qisqa ro'yxat uchun).
// Xatoda bo'sh ro'yxat qaytariladi: blog bo'limi yuklanmasa ham sahifaning
// qolgan qismi (maqolalar, ta'lim, profil havolalari) ko'rinishi kerak.
export function useBlogPosts(limit: number) {
  const [posts, setPosts] = useState<BlogPostSummary[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE_URL}/api/blog?limit=${limit}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("request failed"))))
      .then((body: { data: { posts: BlogPostSummary[] } }) => {
        if (!cancelled) setPosts(body.data.posts);
      })
      .catch(() => {
        if (!cancelled) setPosts([]);
      });
    return () => {
      cancelled = true;
    };
  }, [limit]);

  return { posts };
}
