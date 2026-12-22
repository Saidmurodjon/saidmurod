// Sessiya tahrirlash paytida tugasa, login sahifasiga o'tmasdan shu yerda kirish:
// matn ekranda qoladi va to'xtab qolgan so'rov qayta yuboriladi.
import { useState, type FormEvent } from "react";
import { request } from "./api";

const inputClass =
  "w-full min-w-0 rounded-xl border border-line-soft bg-bg px-3.5 py-2 text-sm text-ink outline-none placeholder:text-muted focus:border-accent sm:w-auto sm:flex-1";

// Alohida <form>: brauzer parol menejeri maydonlarni taniy olishi uchun.
export function LoginPanel({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await request("/api/admin/auth/login", "POST", { email, password });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kirib bo'lmadi");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="adm-card p-4" aria-label="Qayta kirish">
      <p role="alert" className="mb-2 text-sm text-ink">
        Sessiya tugadi. Matningiz joyida, davom etish uchun qayta kiring.
      </p>
      <div className="flex flex-wrap gap-2">
        <input type="email" required autoFocus autoComplete="username" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        <input type="password" required autoComplete="current-password" placeholder="Parol" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        <button type="submit" disabled={busy} className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90 disabled:opacity-60">
          {busy ? "Tekshirilmoqda…" : "Kirish"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-full border border-line-soft px-4 py-2 text-sm text-ink hover:border-accent hover:text-accent">
          Bekor qilish
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-[var(--pulse)]">{error}</p>}
    </form>
  );
}
