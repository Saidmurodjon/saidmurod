import { useEffect, useState } from "react";
import type { ContactMessageRecord, CvLinkInfo } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";
import { request } from "./blog/api";
import { formatDay, formatDayTime } from "./ui/format";

const cvButton =
  "rounded-full border border-line-soft px-3 py-1.5 text-sm text-ink hover:border-accent hover:text-accent disabled:opacity-60";

export function AdminMessages() {
  const [items, setItems] = useState<ContactMessageRecord[] | null>(null);
  const [cvLinks, setCvLinks] = useState<CvLinkInfo[]>([]);
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});
  const [openId, setOpenId] = useState<number | null>(null);
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/admin/contact`, { credentials: "include" })
      .then((res) => res.json())
      .then((body: { data: ContactMessageRecord[] }) => setItems(body.data));
    // Havolalar yuklanmasa ham xabarlarni o'qish va javob berish ishlayveradi.
    void loadCvLinks().catch(() => setError("CV havolalari ro'yxati yuklanmadi"));
  }, []);

  async function loadCvLinks() {
    setCvLinks(await request<CvLinkInfo[]>("/api/admin/contact/cv-links"));
  }

  // Javob ham, CV havolasi ham xabarni "javob berilgan" qiladi va yangilangan yozuvni qaytaradi.
  async function answer(id: number, action: "reply" | "cv", body: Record<string, string>) {
    setPendingId(id);
    setError(null);
    try {
      const updated = await request<ContactMessageRecord>(`/api/admin/contact/${id}/${action}`, "POST", body);
      setItems((prev) => prev?.map((it) => (it.id === id ? updated : it)) ?? prev);
      if (action === "cv") await loadCvLinks();
      setOpenId(null);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Javob yuborilmadi");
      return false;
    } finally {
      setPendingId(null);
    }
  }

  async function sendReply(id: number) {
    const text = (replyDrafts[id] ?? "").trim();
    if (text && (await answer(id, "reply", { message: text }))) setReplyDrafts((prev) => ({ ...prev, [id]: "" }));
  }

  async function cancelCvLink(id: number) {
    setPendingId(id);
    setError(null);
    try {
      await request(`/api/admin/contact/${id}/cv`, "DELETE");
      setCvLinks((prev) => prev.filter((link) => link.messageId !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Havola bekor qilinmadi");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div>
      {error && openId === null && (
        <p role="alert" className="mb-3 text-sm text-[var(--pulse)]">
          {error}
        </p>
      )}
      <div className="flex flex-col gap-3">
        {(items ?? []).map((item) => {
          const isOpen = openId === item.id;
          const cvLink = cvLinks.find((link) => link.messageId === item.id);
          return (
            <div key={item.id} className="rounded-2xl bg-bg-raised p-4">
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
                <div className="min-w-0">
                  <p className="font-medium text-ink">
                    {item.name} <span className="font-normal text-muted">&lt;{item.email}&gt;</span>
                  </p>
                  {item.subject && <p className="mt-0.5 text-sm text-muted">{item.subject}</p>}
                  <p className="mt-2 whitespace-pre-wrap text-sm text-ink">{item.message}</p>
                  <p className="mt-2 text-xs text-muted">{formatDayTime(item.createdAt)}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  {item.repliedAt && (
                    <span className="rounded-full bg-[var(--pill-secondary-bg)] px-3 py-1 text-xs font-medium text-accent">
                      Javob berilgan: {formatDay(item.repliedAt)}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setOpenId(isOpen ? null : item.id);
                      setError(null);
                    }}
                    className="rounded-full border border-line-soft px-3 py-1.5 text-sm text-ink hover:border-accent hover:text-accent"
                  >
                    {item.repliedAt ? "Yana javob berish" : "Javob berish"}
                  </button>
                </div>
              </div>

              {item.repliedAt && item.replyText && !isOpen && (
                <div className="mt-3 rounded-xl bg-bg p-3 text-sm text-muted">
                  <span className="font-medium text-ink">Javobingiz: </span>
                  {item.replyText}
                </div>
              )}

              {cvLink && (
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
                  <span>
                    CV havolasi {formatDay(cvLink.expiresAt)} gacha ochiq ({cvLink.access === "download" ? "ko'rish va yuklab olish" : "faqat ko'rish"}), ochilgan
                    qurilmalar: {cvLink.devices}/3
                  </span>
                  <button type="button" disabled={pendingId === item.id} onClick={() => void cancelCvLink(item.id)} className={cvButton}>
                    Havolani bekor qilish
                  </button>
                </div>
              )}

              {isOpen && (
                <div className="mt-4 flex flex-col gap-3 border-t border-line-soft pt-4">
                  <textarea
                    value={replyDrafts[item.id] ?? ""}
                    onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))}
                    placeholder="Javob matni…"
                    rows={4}
                    className="w-full rounded-xl border border-line-soft bg-bg px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-muted focus:border-accent"
                  />
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={pendingId === item.id}
                      onClick={() => sendReply(item.id)}
                      className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90 disabled:opacity-60"
                    >
                      {pendingId === item.id ? "Yuborilmoqda…" : "Javobni yuborish"}
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 border-t border-line-soft pt-3">
                    <span className="text-sm text-muted">CV havolasi (14 kun):</span>
                    <button type="button" disabled={pendingId === item.id} onClick={() => void answer(item.id, "cv", { access: "view" })} className={cvButton}>
                      Faqat ko'rish
                    </button>
                    <button type="button" disabled={pendingId === item.id} onClick={() => void answer(item.id, "cv", { access: "download" })} className={cvButton}>
                      Ko'rish va yuklab olish
                    </button>
                  </div>
                  {error && (
                    <p role="alert" className="text-sm text-[var(--pulse)]">
                      {error}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
        {items === null && <p className="text-muted">Yuklanmoqda…</p>}
        {items && items.length === 0 && <p className="text-muted">Hali xabar yo'q.</p>}
      </div>
    </div>
  );
}
