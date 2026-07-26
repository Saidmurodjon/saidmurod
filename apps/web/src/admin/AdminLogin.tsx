import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config";

export function AdminLogin() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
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
        throw new Error(body?.error?.message ?? "Login failed");
      }
      navigate("/admin/portfolio");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  }

  const fieldClass =
    "w-full rounded-2xl border border-line-soft bg-bg-raised px-4 py-3 text-sm text-ink outline-none placeholder:text-muted focus:border-accent";

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-5">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-[20px] bg-bg-raised p-8 shadow-[var(--shadow)]">
        <h1 className="mb-6 text-xl font-semibold text-ink">Admin</h1>
        <div className="flex flex-col gap-3">
          <input name="email" type="email" required placeholder="Email" className={fieldClass} />
          <input name="password" type="password" required placeholder="Password" className={fieldClass} />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="mt-5 w-full rounded-full bg-accent px-6 py-3 font-medium text-[var(--pill-primary-ink)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "…" : "Sign in"}
        </button>
        {error && <p className="mt-4 text-sm text-[var(--pulse)]">{error}</p>}
      </form>
    </div>
  );
}
