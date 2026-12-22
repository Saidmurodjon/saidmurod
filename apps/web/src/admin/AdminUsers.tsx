// Saytda ro'yxatdan o'tgan tashrifchilar. Faqat ko'rish uchun: hisobni egasining o'zi o'chiradi.
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import type { AdminUserRecord } from "@saidmurod/shared";
import { request } from "./blog/api";
import { formatDay } from "./ui/format";

const METHOD_LABELS: Record<AdminUserRecord["providers"][number], string> = {
  google: "Google",
  github: "GitHub",
  telegram: "Telegram",
  password: "Parol",
};

export function AdminUsers() {
  const [users, setUsers] = useState<AdminUserRecord[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    request<AdminUserRecord[]>("/api/admin/users")
      .then(setUsers)
      .catch(() => setFailed(true));
  }, []);

  const q = query.trim().toLowerCase();
  const visible = (users ?? []).filter((u) => `${u.name} ${u.email ?? ""}`.toLowerCase().includes(q));

  return (
    <>
      <div className="adm-filters">
        <label className="adm-search">
          <Search aria-hidden="true" />
          <input type="search" className="adm-input" placeholder="Ism yoki email" aria-label="Foydalanuvchi qidirish" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>
      <section className="adm-card">
        {visible.length > 0 ? (
          <table className="adm-table">
            <thead>
              <tr>
                <th>Ism</th>
                <th>Email</th>
                <th>Kirish usuli</th>
                <th className="num">Qo'shilgan</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="adm-title-cell">
                      {u.picture ? (
                        <img className="adm-avatar" src={u.picture} alt="" referrerPolicy="no-referrer" loading="lazy" />
                      ) : (
                        <span className="adm-avatar" aria-hidden="true">{u.name.slice(0, 1).toUpperCase()}</span>
                      )}
                      {u.name}
                      {u.blocked && <span className="adm-badge danger">Bloklangan</span>}
                    </div>
                  </td>
                  <td className="[overflow-wrap:anywhere] max-sm:col-span-full">
                    {u.email ?? "–"} {u.email && !u.emailVerified && <span className="adm-badge warn">Tasdiqlanmagan</span>}
                  </td>
                  <td className="max-sm:col-span-2">{u.providers.map((p) => METHOD_LABELS[p]).join(", ")}</td>
                  <td className="num">{formatDay(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="adm-empty">
            {failed ? "Ro'yxatni yuklab bo'lmadi." : !users ? "Yuklanmoqda…" : users.length ? "Hech kim topilmadi." : "Hali hech kim ro'yxatdan o'tmagan."}
          </p>
        )}
      </section>
    </>
  );
}
