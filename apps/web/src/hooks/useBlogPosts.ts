import { useEffect, useState } from "react";
import type { BlogPost } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";

// blog.saidmurod.com dagi so'nggi postlarni o'z API'imiz orqali oladi
// (to'g'ridan-to'g'ri blogga murojaat CORS'da bloklanadi - sabab uchun
// apps/api/src/services/blog.service.ts ga qarang).
//
// Xatoda bo'sh ro'yxat qaytariladi, chunki blog bu saytdan mustaqil tashqi
// tizim: u ishlamay qolsa /research sahifasining qolgan qismi (ilmiy
// maqolalar, ta'lim, profil havolalari) baribir ko'rinishi kerak.
export function useBlogPosts(limit: number) {
  const [posts, setPosts] = useState<BlogPost[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE_URL}/api/blog-posts?limit=${limit}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("request failed"))))
      .then((body: { data: BlogPost[] }) => {
        if (!cancelled) setPosts(body.data);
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
