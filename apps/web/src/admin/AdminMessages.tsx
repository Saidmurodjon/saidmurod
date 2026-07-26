import { useEffect, useState } from "react";
import type { ContactMessageRecord } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";

export function AdminMessages() {
  const [items, setItems] = useState<ContactMessageRecord[] | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});
  const [openId, setOpenId] = useState<number | null>(null);
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/admin/contact`, { credentials: "include" })
      .then((res) => res.json())
      .then((body: { data: ContactMessageRecord[] }) => setItems(body.data));
  }, []);

  async function sendReply(id: number) {
    const text = (replyDrafts[id] ?? "").trim();
    if (!text) return;
    setPendingId(id);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/contact/${id}/reply`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error?.message ?? "Failed to send reply");
      }
      const body: { data: ContactMessageRecord } = await res.json();
      setItems((prev) => prev?.map((it) => (it.id === id ? body.data : it)) ?? prev);
      setReplyDrafts((prev) => ({ ...prev, [id]: "" }));
      setOpenId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send reply");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-medium text-ink">Messages</h1>
      <div className="flex flex-col gap-3">
        {(items ?? []).map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} className="rounded-2xl bg-bg-raised p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-medium text-ink">
                    {item.name} <span className="font-normal text-muted">&lt;{item.email}&gt;</span>
                  </p>
                  {item.subject && <p className="mt-0.5 text-sm text-muted">{item.subject}</p>}
                  <p className="mt-2 whitespace-pre-wrap text-sm text-ink">{item.message}</p>
                  <p className="mt-2 text-xs text-muted">{new Date(item.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  {item.repliedAt && (
                    <span className="rounded-full bg-[var(--pill-secondary-bg)] px-3 py-1 text-xs font-medium text-accent">
                      Replied {new Date(item.repliedAt).toLocaleDateString()}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="rounded-full border border-line-soft px-3 py-1.5 text-sm text-ink hover:border-accent hover:text-accent"
                  >
                    {item.repliedAt ? "Reply again" : "Reply"}
                  </button>
                </div>
              </div>

              {item.repliedAt && item.replyText && !isOpen && (
                <div className="mt-3 rounded-xl bg-bg p-3 text-sm text-muted">
                  <span className="font-medium text-ink">Your reply: </span>
                  {item.replyText}
                </div>
              )}

              {isOpen && (
                <div className="mt-4 flex flex-col gap-3 border-t border-line-soft pt-4">
                  <textarea
                    value={replyDrafts[item.id] ?? ""}
                    onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))}
                    placeholder="Write a reply…"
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
                      {pendingId === item.id ? "Sending…" : "Send reply"}
                    </button>
                    {error && <p className="text-sm text-[var(--pulse)]">{error}</p>}
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {items === null && <p className="text-muted">Loading…</p>}
        {items && items.length === 0 && <p className="text-muted">No messages yet.</p>}
      </div>
    </div>
  );
}
