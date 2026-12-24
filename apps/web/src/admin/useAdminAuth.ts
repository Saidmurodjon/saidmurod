import { useCallback, useEffect, useState } from "react";
import { AuthError } from "../components/auth/authApi";
import { API_BASE_URL } from "../config";

interface AdminAuthState {
  email: string | null;
  loading: boolean;
}

/** Admin paroli bilan kirish. Xatolar tashrif buyuruvchi formasidagi kodlarga o'giriladi: forma bitta. */
export async function adminLogin(input: { email: string; password: string }): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/admin/auth/login`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  }).catch(() => {
    throw new AuthError("network");
  });
  if (!res.ok) throw new AuthError(res.status === 401 ? "bad_credentials" : res.status === 429 ? "too_many" : "server");
}

export function useAdminAuth() {
  const [state, setState] = useState<AdminAuthState>({ email: null, loading: true });

  const refresh = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/auth/me`, { credentials: "include" });
      if (!res.ok) throw new Error("not authenticated");
      const body: { data: { email: string } } = await res.json();
      setState({ email: body.data.email, loading: false });
    } catch {
      setState({ email: null, loading: false });
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function logout() {
    await fetch(`${API_BASE_URL}/api/admin/auth/logout`, { method: "POST", credentials: "include" });
    setState({ email: null, loading: false });
  }

  return { ...state, refresh, logout };
}
