// Tashrif buyuruvchi hisobi (/api/auth/*) bilan ishlaydigan yagona joy: so'rov
// shakli, xato kodlari va kirishdan keyingi manzil tekshiruvi. Sahifalar fetch
// chaqirmaydi, hammasi hooks/useAuth* orqali shu yerdan o'tadi.
import type { AuthErrorCode as ServerErrorCode, AuthUser, Locale } from "@saidmurod/shared";
import { API_BASE_URL } from "../../config";

// Server qaytaradigan kodlar: har biriga i18n'da `auth.errors.<kod>` matni bor.
// Record: umumiy turga yangi kod qo'shilsa, bu yerda ham yozilmaguncha tsc o'tkazmaydi.
const SERVER_CODES: Record<ServerErrorCode, true> = {
  bad_request: true,
  bad_credentials: true,
  email_taken: true,
  weak_password: true,
  too_many: true,
  bad_token: true,
  blocked: true,
  expired: true,
  not_configured: true,
  unauthorized: true,
};

/** Server kodlari + javob umuman kelmagan yoki tushunarsiz bo'lgan holatlar. */
export type AuthErrorCode = ServerErrorCode | "network" | "server";

/** `code` doim tarjimasi bor qiymat: xom server matni foydalanuvchiga chiqmaydi. */
export class AuthError extends Error {
  code: AuthErrorCode;
  constructor(code: AuthErrorCode) {
    super(code);
    this.code = code;
  }
}

export function toAuthErrorCode(error: unknown): AuthErrorCode {
  return error instanceof AuthError ? error.code : "network";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readErrorCode(body: unknown): AuthErrorCode {
  const message = isRecord(body) && isRecord(body.error) ? body.error.message : undefined;
  return typeof message === "string" && Object.hasOwn(SERVER_CODES, message) ? (message as ServerErrorCode) : "server";
}

/** `data`ni qaytaradi yoki AuthError tashlaydi. Tarmoq xatosi ham AuthError ("network") bo'ladi. */
export async function authRequest(method: "GET" | "POST" | "DELETE", path: string, body?: object): Promise<unknown> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/api/auth${path}`, {
      method,
      credentials: "include",
      signal: AbortSignal.timeout(15_000),
      ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new AuthError("network");
  }
  const json: unknown = await res.json().catch(() => null);
  if (!res.ok) throw new AuthError(readErrorCode(json));
  return isRecord(json) ? json.data : null;
}

/** Javobdagi `user`ni ajratadi; kutilmagan shaklda null (sayt yiqilmasin). */
export function readUser(data: unknown): AuthUser | null {
  if (!isRecord(data) || !isRecord(data.user)) return null;
  const { id, name } = data.user;
  return typeof id === "string" && typeof name === "string" ? (data.user as unknown as AuthUser) : null;
}

/** Google va GitHub'ga to'liq sahifa o'tishi bilan boriladi, fetch bilan emas. */
export function oauthUrl(provider: "google" | "github", locale: Locale, next: string): string {
  return `${API_BASE_URL}/api/auth/${provider}?${new URLSearchParams({ locale, next })}`;
}

/**
 * `?next=` faqat shu saytdagi yo'l bo'lsa qabul qilinadi (ochiq redirect bo'lmasin).
 * "//host" va "/\host" ni brauzer boshqa domen deb o'qiydi, shuning uchun qiymat
 * matn sifatida emas, URL sifatida tekshiriladi. Kirish sahifasining o'zi ham rad
 * etiladi: aks holda kirgan odam aylanib qoladi.
 */
export function safeNextPath(raw: string | null): string | null {
  if (!raw?.startsWith("/")) return null;
  try {
    const url = new URL(raw, window.location.origin);
    if (url.origin !== window.location.origin || url.pathname.startsWith("//")) return null;
    if (isAuthPath(url.pathname)) return null;
    return url.pathname + url.search + url.hash;
  } catch {
    return null;
  }
}

export function isAuthPath(pathname: string): boolean {
  return /^\/[a-z]{2}\/(login|reset)\/?$/.test(pathname);
}
