// /admin/mistakes: tashrif buyuruvchilar ko'rsatgan xatolar. Tuzatilmaganlari tepada.
import { useEffect, useState } from "react";
import type { MistakeReportRecord } from "@saidmurod/shared";
import { request } from "./blog/api";
import { formatDay, formatDayTime } from "./ui/format";

export function AdminMistakes() {
  const [items, setItems] = useState<MistakeReportRecord[] | null>(null);
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    request<MistakeReportRecord[]>("/api/admin/mistakes")
      .then(setItems)
      .catch(() => setError("Ro'yxat yuklanmadi. Sahifani yangilang."));
  }, []);

  async function setResolved(id: number, resolved: boolean) {
    setPendingId(id);
    setError(null);
    try {
      const updated = await request<MistakeReportRecord>(`/api/admin/mistakes/${id}`, "PATCH", { resolved });
      setItems((prev) => prev?.map((it) => (it.id === id ? updated : it)) ?? prev);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Holat o'zgarmadi");
    } finally {
      setPendingId(null);
    }
  }

  const sorted = [...(items ?? [])].sort((a, b) => Number(Boolean(a.resolvedAt)) - Number(Boolean(b.resolvedAt)));

  return (
    <div>
      {error && (
        <p role="alert" className="mb-3 text-sm text-[var(--pulse)]">
          {error}
        </p>
      )}
      <div className="flex flex-col gap-3">
        {sorted.map((item) => (
          <div key={item.id} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 rounded-2xl bg-bg-raised p-4">
            <div className="min-w-0 flex-1 basis-64 break-words text-sm">
              {item.quote && <p className="font-medium text-ink">«{item.quote}»</p>}
              {item.comment && <p className="mt-1 whitespace-pre-wrap text-ink">{item.comment}</p>}
              {item.context && <p className="mt-1 text-muted">Atrofdagi matn: {item.context}</p>}
              <p className="mt-2 text-xs text-muted">
                <a href={item.pagePath} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                  {item.pagePath}
                </a>{" "}
                · {formatDayTime(item.createdAt)}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
              <span className={`adm-badge ${item.resolvedAt ? "ok" : "warn"}`}>
                {item.resolvedAt ? `Tuzatildi: ${formatDay(item.resolvedAt)}` : "Yangi"}
              </span>
              <button type="button" className="adm-btn sm" disabled={pendingId === item.id} onClick={() => void setResolved(item.id, !item.resolvedAt)}>
                {item.resolvedAt ? "Qayta ochish" : "Tuzatildi"}
              </button>
            </div>
          </div>
        ))}
        {items === null && !error && <p className="text-muted">Yuklanmoqda…</p>}
        {items?.length === 0 && <p className="text-muted">Hali xato haqida xabar yo'q.</p>}
      </div>
    </div>
  );
}
