// Blog admin API bilan ishlash: ro'yxat, tahrirlagich va rasm yuklash bitta
// so'rov funksiyasidan foydalanadi, shunda 401 hamma joyda bir xil aniqlanadi.
import { API_BASE_URL } from "../../config";

export type PostStatus = "draft" | "published";

export interface PostSummary {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string | null;
  category: string | null;
  status: PostStatus;
  views: number;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Post extends PostSummary {
  content: string;
}

// Eski blogdagi kalitlar (PostEditor.jsx) - mavjud yozuvlar shularga bog'langan.
export const CATEGORIES = ["energy", "technology", "personal", "uncategorized"];

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// Status kodi saqlanadi, chunki 401 xato emas - qayta login qilish signali.
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// Cookie bilan so'rov yuboradi va {data} ichini qaytaradi.
export async function request<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const isForm = body instanceof FormData;
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    credentials: "include",
    headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  });
  const json: unknown = await res.json().catch(() => null);
  const payload = json as { data?: T; error?: { message?: string } } | null;
  if (!res.ok || payload?.data === undefined) {
    throw new ApiError(payload?.error?.message ?? `So'rov bajarilmadi (${res.status})`, res.status);
  }
  return payload.data;
}

// Serverga yubormasdan oldin tekshiradi: 8 MB faylni bekorga yuklamaslik uchun.
export function imageProblem(file: File) {
  if (!IMAGE_TYPES.includes(file.type)) return `${file.name}: faqat JPEG, PNG, WebP yoki GIF.`;
  if (file.size > MAX_IMAGE_BYTES) return `${file.name}: 8 MB dan oshmasligi kerak.`;
  return null;
}

// Bitta rasmni yuklab, ommaviy URL qaytaradi.
export async function uploadImage(file: File) {
  const form = new FormData();
  form.append("file", file);
  const { url } = await request<{ url: string }>("/api/admin/blog/images", "POST", form);
  return url;
}
