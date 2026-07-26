import { useEffect, useState } from "react";
import type { Profession } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";
import { PROFESSION_ICON_KEYS } from "../data/professionIcons";

interface ProfessionForm {
  slug: string;
  title: string;
  shortDescription: string;
  icon: string;
  detailIntro: string;
  skillsLabel: string;
  skills: string;
  note: string;
  ctaLabel: string;
  ctaPath: string;
  sortOrder: string;
}

const EMPTY_FORM: ProfessionForm = {
  slug: "",
  title: "",
  shortDescription: "",
  icon: PROFESSION_ICON_KEYS[0] ?? "code",
  detailIntro: "",
  skillsLabel: "",
  skills: "",
  note: "",
  ctaLabel: "",
  ctaPath: "",
  sortOrder: "0",
};

function toForm(item: Profession): ProfessionForm {
  return {
    slug: item.slug,
    title: item.title,
    shortDescription: item.shortDescription,
    icon: item.icon,
    detailIntro: item.detailIntro,
    skillsLabel: item.skillsLabel ?? "",
    skills: item.skills.join(", "),
    note: item.note ?? "",
    ctaLabel: item.ctaLabel ?? "",
    ctaPath: item.ctaPath ?? "",
    sortOrder: String(item.sortOrder),
  };
}

function toPayload(form: ProfessionForm) {
  return {
    title: form.title,
    shortDescription: form.shortDescription,
    icon: form.icon,
    detailIntro: form.detailIntro,
    skillsLabel: form.skillsLabel.trim() || null,
    skills: form.skills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    note: form.note.trim() || null,
    ctaLabel: form.ctaLabel.trim() || null,
    ctaPath: form.ctaPath.trim() || null,
    sortOrder: Number(form.sortOrder) || 0,
  };
}

const fieldClass =
  "w-full rounded-xl border border-line-soft bg-bg px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-muted focus:border-accent";

function ProfessionFields({
  form,
  setForm,
  includeSlug,
}: {
  form: ProfessionForm;
  setForm: (form: ProfessionForm) => void;
  includeSlug?: boolean;
}) {
  return (
    <div className="flex flex-col gap-3">
      {includeSlug && (
        <input
          value={form.slug}
          onChange={(e) => setForm({ ...form, slug: e.target.value })}
          placeholder="Slug (e.g. developer, lowercase + hyphens)"
          className={fieldClass}
        />
      )}
      <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className={fieldClass} />
      <input
        value={form.shortDescription}
        onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
        placeholder="Short description (home card / pill)"
        className={fieldClass}
      />
      <select value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} className={fieldClass}>
        {PROFESSION_ICON_KEYS.map((icon) => (
          <option key={icon} value={icon}>
            {icon}
          </option>
        ))}
      </select>
      <textarea
        value={form.detailIntro}
        onChange={(e) => setForm({ ...form, detailIntro: e.target.value })}
        placeholder="Detail page intro paragraph"
        rows={3}
        className={fieldClass}
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input
          value={form.skillsLabel}
          onChange={(e) => setForm({ ...form, skillsLabel: e.target.value })}
          placeholder="Skills section label (e.g. Skills, Services) — optional"
          className={fieldClass}
        />
        <input
          value={form.skills}
          onChange={(e) => setForm({ ...form, skills: e.target.value })}
          placeholder="Skills (comma separated)"
          className={fieldClass}
        />
      </div>
      <textarea
        value={form.note}
        onChange={(e) => setForm({ ...form, note: e.target.value })}
        placeholder="Optional note block"
        rows={2}
        className={fieldClass}
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <input
          value={form.ctaLabel}
          onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })}
          placeholder="CTA label — optional"
          className={fieldClass}
        />
        <input
          value={form.ctaPath}
          onChange={(e) => setForm({ ...form, ctaPath: e.target.value })}
          placeholder="CTA path, e.g. /research"
          className={fieldClass}
        />
        <input
          value={form.sortOrder}
          onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
          placeholder="Sort order"
          type="number"
          className={fieldClass}
        />
      </div>
    </div>
  );
}

export function AdminProfessions() {
  const [items, setItems] = useState<Profession[] | null>(null);
  const [pendingId, setPendingId] = useState<number | "new" | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProfessionForm | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [creating, setCreating] = useState(false);
  const [newForm, setNewForm] = useState<ProfessionForm>(EMPTY_FORM);
  const [createError, setCreateError] = useState<string | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/admin/professions`, { credentials: "include" })
      .then((res) => res.json())
      .then((body: { data: Profession[] }) => setItems(body.data));
  }, []);

  async function patchItem(id: number, patch: Record<string, unknown>) {
    const res = await fetch(`${API_BASE_URL}/api/admin/professions/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      throw new Error(body?.error?.message ?? "Update failed");
    }
    const body: { data: Profession } = await res.json();
    setItems((prev) => prev?.map((it) => (it.id === id ? body.data : it)) ?? prev);
    return body.data;
  }

  async function toggleStatus(item: Profession) {
    setPendingId(item.id);
    try {
      await patchItem(item.id, { status: item.status === "published" ? "draft" : "published" });
    } finally {
      setPendingId(null);
    }
  }

  function startEdit(item: Profession) {
    setEditingId(item.id);
    setForm(toForm(item));
    setSaveError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(null);
    setSaveError(null);
  }

  async function saveEdit(id: number) {
    if (!form) return;
    setPendingId(id);
    setSaveError(null);
    try {
      await patchItem(id, toPayload(form));
      cancelEdit();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setPendingId(null);
    }
  }

  async function deleteItem(id: number) {
    setPendingId(id);
    setDeleteError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/professions/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error?.message ?? "Delete failed");
      }
      setItems((prev) => prev?.filter((it) => it.id !== id) ?? prev);
      setConfirmDeleteId(null);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setPendingId(null);
    }
  }

  async function createItem() {
    setPendingId("new");
    setCreateError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/professions`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: newForm.slug.trim(), ...toPayload(newForm) }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error?.message ?? "Create failed");
      }
      const body: { data: Profession } = await res.json();
      setItems((prev) => [...(prev ?? []), body.data]);
      setCreating(false);
      setNewForm(EMPTY_FORM);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "Create failed");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-medium text-ink">Professions</h1>
        <button
          type="button"
          onClick={() => {
            setCreating((v) => !v);
            setCreateError(null);
          }}
          className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90"
        >
          {creating ? "Cancel" : "+ New profession"}
        </button>
      </div>

      {creating && (
        <div className="mb-6 rounded-2xl bg-bg-raised p-4">
          <ProfessionFields form={newForm} setForm={setNewForm} includeSlug />
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              disabled={pendingId === "new"}
              onClick={createItem}
              className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90 disabled:opacity-60"
            >
              {pendingId === "new" ? "Creating…" : "Create (as draft)"}
            </button>
            {createError && <p className="text-sm text-[var(--pulse)]">{createError}</p>}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {(items ?? []).map((item) => {
          const isEditing = editingId === item.id;
          return (
            <div key={item.id} className="rounded-2xl bg-bg-raised p-4">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{item.title}</p>
                  <p className="truncate text-sm text-muted">
                    {item.slug} · {item.icon}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      item.status === "published" ? "bg-[var(--pill-secondary-bg)] text-accent" : "bg-bg text-muted"
                    }`}
                  >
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
                    onClick={() => (isEditing ? cancelEdit() : startEdit(item))}
                    className="rounded-full border border-line-soft px-3 py-1.5 text-sm text-ink hover:border-accent hover:text-accent"
                  >
                    {isEditing ? "Cancel" : "Edit"}
                  </button>
                  {confirmDeleteId === item.id ? (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted">Delete?</span>
                      <button
                        type="button"
                        disabled={pendingId === item.id}
                        onClick={() => deleteItem(item.id)}
                        className="rounded-full bg-[var(--pulse)] px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
                      >
                        {pendingId === item.id ? "…" : "Confirm"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteId(null);
                          setDeleteError(null);
                        }}
                        className="rounded-full border border-line-soft px-3 py-1.5 text-sm text-ink hover:border-accent hover:text-accent"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDeleteId(item.id);
                        setDeleteError(null);
                      }}
                      className="rounded-full border border-line-soft px-3 py-1.5 text-sm text-[var(--pulse)] hover:border-[var(--pulse)]"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
              {confirmDeleteId === item.id && deleteError && <p className="mt-2 text-sm text-[var(--pulse)]">{deleteError}</p>}

              {isEditing && form && (
                <div className="mt-4 border-t border-line-soft pt-4">
                  <ProfessionFields form={form} setForm={setForm} />
                  <div className="mt-3 flex items-center gap-3">
                    <button
                      type="button"
                      disabled={pendingId === item.id}
                      onClick={() => saveEdit(item.id)}
                      className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90 disabled:opacity-60"
                    >
                      {pendingId === item.id ? "Saving…" : "Save changes"}
                    </button>
                    {saveError && <p className="text-sm text-[var(--pulse)]">{saveError}</p>}
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {items === null && <p className="text-muted">Loading…</p>}
        {items && items.length === 0 && <p className="text-muted">No professions yet.</p>}
      </div>
    </div>
  );
}
