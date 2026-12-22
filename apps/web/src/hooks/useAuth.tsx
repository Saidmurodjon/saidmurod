// Tashrif buyuruvchi sessiyasi: /api/auth/me butun ilova uchun bir marta so'raladi
// va header, kirish hamda hisob sahifalari bitta holatdan o'qiydi. Admin
// sessiyasidan (admin/useAdminAuth.ts) butunlay alohida.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { AuthUser, Locale } from "@saidmurod/shared";
import { AuthError, authRequest, readUser } from "../components/auth/authApi";

// Oxirgi marta kirgan edimi: /me javobi kelguncha header to'g'ri ko'rinishda
// tursin ("Kirish" chiqib, keyin avatarga almashib miltillamasin). Bu faqat
// ko'rinish uchun belgi, sessiyaning o'zi httpOnly cookie'da.
const HINT_KEY = "saidmurod:signed-in";

export function rememberSignIn(signedIn: boolean) {
  if (signedIn) window.localStorage.setItem(HINT_KEY, "1");
  else window.localStorage.removeItem(HINT_KEY);
}

interface AuthContextValue {
  /** "failed": API javob bermadi. Ommaviy sahifalar buni kirmagan holat deb ko'rsatadi. */
  status: "loading" | "ready" | "failed";
  user: AuthUser | null;
  /** /me javobigacha: bu brauzerda oxirgi marta hisobga kirilgan edi. */
  likelySignedIn: boolean;
  refresh: () => Promise<void>;
  login: (input: { email: string; password: string }) => Promise<void>;
  register: (input: { name: string; email: string; password: string; locale: Locale }) => Promise<void>;
  requestReset: (input: { email: string; locale: Locale }) => Promise<void>;
  resetPassword: (input: { token: string; password: string }) => Promise<void>;
  acceptUser: (user: AuthUser) => void;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthContextValue["status"]>("loading");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [likelySignedIn] = useState(() => window.localStorage.getItem(HINT_KEY) === "1");

  const applyUser = useCallback((next: AuthUser | null) => {
    setUser(next);
    setStatus("ready");
    rememberSignIn(next !== null);
  }, []);

  const refresh = useCallback(async () => {
    try {
      applyUser(readUser(await authRequest("GET", "/me")));
    } catch {
      setStatus("failed");
    }
  }, [applyUser]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo<AuthContextValue>(() => {
    // Javobda user bo'lmasa sessiya /me orqali tekshiriladi: cookie saqlanmagan
    // bo'lsa (brauzer bloklagan), odam "kirdim" deb adashib qolmasin.
    async function signInWith(path: string, body: object) {
      const signedIn = readUser(await authRequest("POST", path, body)) ?? readUser(await authRequest("GET", "/me"));
      if (!signedIn) throw new AuthError("unauthorized");
      applyUser(signedIn);
    }
    return {
      status,
      user,
      likelySignedIn,
      refresh,
      login: (input) => signInWith("/login", input),
      register: (input) => signInWith("/register", input),
      requestReset: async (input) => {
        await authRequest("POST", "/forgot", input);
      },
      resetPassword: (input) => signInWith("/reset", input),
      acceptUser: applyUser,
      logout: async () => {
        await authRequest("POST", "/logout", {});
        applyUser(null);
      },
      deleteAccount: async () => {
        await authRequest("DELETE", "/account");
        applyUser(null);
      },
    };
  }, [status, user, likelySignedIn, refresh, applyUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
