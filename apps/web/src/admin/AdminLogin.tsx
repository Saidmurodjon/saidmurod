// Admin panelga kirish: Google yoki email va parol.
import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { oauthUrl } from "../components/auth/authApi";
import { ProviderIcon } from "../components/auth/providerIcons";
import { API_BASE_URL } from "../config";
import "./ui/admin.css";

export function AdminLogin() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // The server sends a Google account without admin rights back here.
  const [error, setError] = useState<string | null>(
    params.get("error") === "not_admin" ? "Bu Google akkaunt admin emas." : null,
  );
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.get("email"), password: data.get("password") }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error?.message ?? "Kirib bo'lmadi");
      }
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kirib bo'lmadi");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="adm items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="adm-card flex w-full max-w-[360px] flex-col gap-3 p-6">
        <span className="adm-logo" aria-hidden="true">S</span>
        <h1 className="text-lg font-medium">Boshqaruv paneli</h1>
        <a href={oauthUrl("google", "uz", "/admin/dashboard")} className="adm-btn">
          <ProviderIcon provider="google" />
          Google orqali kirish
        </a>
        <p className="adm-help text-center">yoki</p>
        <label className="adm-field">
          Email
          <input name="email" type="email" required autoComplete="username" className="adm-input" />
        </label>
        <label className="adm-field">
          Parol
          <input name="password" type="password" required autoComplete="current-password" className="adm-input" />
        </label>
        <button type="submit" disabled={submitting} className="adm-btn primary mt-1">
          {submitting ? "Tekshirilmoqda…" : "Kirish"}
        </button>
        {error && (
          <p role="alert" className="adm-notice danger">
            <span>{error}</span>
          </p>
        )}
      </form>
    </main>
  );
}
