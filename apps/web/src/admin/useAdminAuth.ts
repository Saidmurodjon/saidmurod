import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL } from "../config";

interface AdminAuthState {
  email: string | null;
  loading: boolean;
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
