import { useEffect, useState } from "react";
import type { ContactChannel } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";
import { CONTACT_ICON_KEYS, contactIcon } from "../data/contactIcons";

interface ChannelForm {
  iconKey: string;
  group: "direct" | "social";
  value: string;
  href: string;
}

const EMPTY_FORM: ChannelForm = { iconKey: CONTACT_ICON_KEYS[0] ?? "email", group: "direct", value: "", href: "" };

function toForm(c: ContactChannel): ChannelForm {
  return { iconKey: c.iconKey, group: c.group, value: c.value, href: c.href };
}

const fieldClass =
  "w-full rounded-xl border border-line-soft bg-bg px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-muted focus:border-accent";

function ChannelFields({ form, setForm }: { form: ChannelForm; setForm: (form: ChannelForm) => void }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <select value={form.iconKey} onChange={(e) => setForm({ ...form, iconKey: e.target.value })} className={fieldClass}>
          {CONTACT_ICON_KEYS.map((key) => (
            <option key={key} value={key}>
              {key}
            </option>
          ))}
        </select>
        <select value={form.group} onChange={(e) => setForm({ ...form, group: e.target.value as "direct" | "social" })} className={fieldClass}>
          <option value="direct">direct (Contact info)</option>
          <option value="social">social (Social)</option>
        </select>
      </div>
      <input
        value={form.value}
        onChange={(e) => setForm({ ...form, value: e.target.value })}
        placeholder="Displayed value, e.g. info@saidmurod.com"
        className={fieldClass}
      />
      <input
        value={form.href}
        onChange={(e) => setForm({ ...form, href: e.target.value })}
        placeholder="Link, e.g. mailto:info@saidmurod.com, tel:+998..., https://..."
        className={fieldClass}
      />
    </div>
  );
}

export function AdminContactChannels() {
  const [items, setItems] = useState<ContactChannel[] | null>(null);
  const [pendingId, setPendingId] = useState<number | "new" | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ChannelForm | null>(null);
  const [creating, setCreating] = useState(false);
  const [newForm, setNewForm] = useState<ChannelForm>(EMPTY_FORM);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/admin/contact-channels`, { credentials: "include" })
      .then((res) => res.json())
      .then((body: { data: ContactChannel[] }) => setItems(body.data));
  }, []);

  async function patchItem(id: number, patch: Record<string, unknown>) {
    const res = await fetch(`${API_BASE_URL}/api/admin/contact-channels/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      throw new Error(body?.error?.message ?? "Update failed");
    }
    const body: { data: ContactChannel } = await res.json();
    setItems((prev) => prev?.map((it) => (it.id === id ? body.data : it)) ?? prev);
  }

  async function toggleStatus(item: ContactChannel) {
    setPendingId(item.id);
    try {
      await patchItem(item.id, { status: item.status === "published" ? "draft" : "published" });
    } finally {
      setPendingId(null);
    }
  }

  async function saveEdit(id: number) {
    if (!form) return;
    setPendingId(id);
    setError(null);
    try {
      await patchItem(id, { ...form });
      setEditingId(null);
      setForm(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setPendingId(null);
    }
  }

  async function deleteItem(id: number) {
    setPendingId(id);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/contact-channels/${id}`, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("Delete failed");
      setItems((prev) => prev?.filter((it) => it.id !== id) ?? prev);
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setPendingId(null);
    }
  }

  async function createItem() {
    setPendingId("new");
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/contact-channels`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newForm),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error?.message ?? "Create failed");
      }
      const body: { data: ContactChannel } = await res.json();
      setItems((prev) => [...(prev ?? []), body.data]);
      setCreating(false);
      setNewForm(EMPTY_FORM);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Create failed");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-medium text-ink">Contact info</h1>
        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90"
        >
          {creating ? "Cancel" : "+ New channel"}
        </button>
      </div>
      <p className="mb-4 text-sm text-muted">
        Shown on /contact, the home contact teaser and the site footer — email, phone, Telegram, and social links.
      </p>

      {creating && (
        <div className="mb-6 rounded-2xl bg-bg-raised p-4">
          <ChannelFields form={newForm} setForm={setNewForm} />
          <button
            type="button"
            disabled={pendingId === "new"}
            onClick={createItem}
            className="mt-3 rounded-full bg-accent px-5 py-2 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90 disabled:opacity-60"
          >
            {pendingId === "new" ? "Creating…" : "Create (as draft)"}
          </button>
        </div>
      )}

      {error && <p className="mb-3 text-sm text-[var(--pulse)]">{error}</p>}

      <div className="flex flex-col gap-3">
        {(items ?? []).map((item) => {
          const isEditing = editingId === item.id;
          return (
            <div key={item.id} className="rounded-2xl bg-bg-raised p-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-[var(--pill-primary-ink)]">
                    <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-current fill-none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                      {contactIcon(item.iconKey)}
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink">{item.value}</p>
                    <p className="truncate text-sm text-muted">
                      {item.iconKey} · {item.group}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${item.status === "published" ? "bg-[var(--pill-secondary-bg)] text-accent" : "bg-bg text-muted"}`}>
                    {item.status}
                  </span>
                  <button
                    type="button"
                    disabled={pendingId === item.id}
                    onClick={() => toggleStatus(item)}
                    className="rounded-full border border-line-soft px-3 py-1.5 text-sm text-ink hover:border-accent hover:text-accent disabled:opacity-50"
                  >
                    {item.status === "published" ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (isEditing) {
                        setEditingId(null);
                        setForm(null);
                      } else {
                        setEditingId(item.id);
                        setForm(toForm(item));
                      }
                    }}
                    className="rounded-full border border-line-soft px-3 py-1.5 text-sm text-ink hover:border-accent hover:text-accent"
                  >
                    {isEditing ? "Cancel" : "Edit"}
                  </button>
                  {confirmDeleteId === item.id ? (
                    <button
                      type="button"
                      disabled={pendingId === item.id}
                      onClick={() => deleteItem(item.id)}
                      className="rounded-full bg-[var(--pulse)] px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
                    >
                      Confirm delete
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="rounded-full border border-line-soft px-3 py-1.5 text-sm text-[var(--pulse)] hover:border-[var(--pulse)]"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
              {isEditing && form && (
                <div className="mt-4 border-t border-line-soft pt-4">
                  <ChannelFields form={form} setForm={setForm} />
                  <button
                    type="button"
                    disabled={pendingId === item.id}
                    onClick={() => saveEdit(item.id)}
                    className="mt-3 rounded-full bg-accent px-5 py-2 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90 disabled:opacity-60"
                  >
                    {pendingId === item.id ? "Saving…" : "Save changes"}
                  </button>
                </div>
              )}
            </div>
          );
        })}
        {items === null && <p className="text-muted">Loading…</p>}
        {items && items.length === 0 && <p className="text-muted">No contact channels yet.</p>}
      </div>
    </div>
  );
}
