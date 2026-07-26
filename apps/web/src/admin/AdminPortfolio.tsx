import { useEffect, useState } from "react";
import type { PortfolioItem, ProfessionRecord } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";

interface ProjectForm {
  slug: string;
  title: string;
  description: string;
  categories: string[];
  techStack: string;
  demoUrl: string;
  githubUrl: string;
  imageUrl: string;
}

const EMPTY_FORM: ProjectForm = {
  slug: "",
  title: "",
  description: "",
  categories: [],
  techStack: "",
  demoUrl: "",
  githubUrl: "",
  imageUrl: "",
};

function toForm(item: PortfolioItem): ProjectForm {
  return {
    slug: item.slug,
    title: item.title,
    description: item.description,
    categories: item.categories,
    techStack: item.techStack.join(", "),
    demoUrl: item.demoUrl ?? "",
    githubUrl: item.githubUrl ?? "",
    imageUrl: item.imageUrl ?? "",
  };
}

function toPayload(form: ProjectForm) {
  return {
    title: form.title,
    description: form.description,
    categories: form.categories,
    techStack: form.techStack
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
    demoUrl: form.demoUrl.trim() || null,
    githubUrl: form.githubUrl.trim() || null,
    imageUrl: form.imageUrl.trim() || null,
  };
}

const fieldClass =
  "w-full rounded-xl border border-line-soft bg-bg px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-muted focus:border-accent";

function ProjectFields({
  form,
  setForm,
  includeSlug,
  professions,
}: {
  form: ProjectForm;
  setForm: (form: ProjectForm) => void;
  includeSlug?: boolean;
  professions: ProfessionRecord[];
}) {
  return (
    <div className="flex flex-col gap-3">
      {includeSlug && (
        <input
          value={form.slug}
          onChange={(e) => setForm({ ...form, slug: e.target.value })}
          placeholder="Slug (e.g. my-project, lowercase + hyphens)"
          className={fieldClass}
        />
      )}
      <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className={fieldClass} />
      <textarea
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
        placeholder="Description"
        rows={3}
        className={fieldClass}
      />
      <div>
        <p className="mb-1.5 text-xs text-muted">Categories — a project can belong to more than one</p>
        <div className="flex flex-wrap gap-3 rounded-xl border border-line-soft bg-bg px-3.5 py-2.5">
          {[...professions.map((p) => ({ slug: p.slug, label: p.titleEn })), { slug: "other", label: "other" }].map((c) => (
            <label key={c.slug} className="flex items-center gap-1.5 text-sm text-ink">
              <input
                type="checkbox"
                checked={form.categories.includes(c.slug)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    categories: e.target.checked ? [...form.categories, c.slug] : form.categories.filter((slug) => slug !== c.slug),
                  })
                }
              />
              {c.label}
            </label>
          ))}
        </div>
      </div>
      <input
        value={form.techStack}
        onChange={(e) => setForm({ ...form, techStack: e.target.value })}
        placeholder="Tech stack (comma separated)"
        className={fieldClass}
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <input value={form.githubUrl} onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} placeholder="GitHub URL" className={fieldClass} />
        <input value={form.demoUrl} onChange={(e) => setForm({ ...form, demoUrl: e.target.value })} placeholder="Demo URL" className={fieldClass} />
        <input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="Image URL" className={fieldClass} />
      </div>
    </div>
  );
}

export function AdminPortfolio() {
  const [items, setItems] = useState<PortfolioItem[] | null>(null);
  const [professions, setProfessions] = useState<ProfessionRecord[]>([]);
  const [pendingId, setPendingId] = useState<number | "new" | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProjectForm | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [creating, setCreating] = useState(false);
  const [newForm, setNewForm] = useState<ProjectForm>(EMPTY_FORM);
  const [createError, setCreateError] = useState<string | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/admin/portfolio`, { credentials: "include" })
      .then((res) => res.json())
      .then((body: { data: PortfolioItem[] }) => setItems(body.data));
    fetch(`${API_BASE_URL}/api/admin/professions`, { credentials: "include" })
      .then((res) => res.json())
      .then((body: { data: ProfessionRecord[] }) => setProfessions(body.data));
  }, []);

  async function patchItem(id: number, patch: Record<string, unknown>) {
    const res = await fetch(`${API_BASE_URL}/api/admin/portfolio/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      throw new Error(body?.error?.message ?? "Update failed");
    }
    const body: { data: PortfolioItem } = await res.json();
    setItems((prev) => prev?.map((it) => (it.id === id ? body.data : it)) ?? prev);
    return body.data;
  }

  async function toggleStatus(item: PortfolioItem) {
    setPendingId(item.id);
    try {
      await patchItem(item.id, { status: item.status === "published" ? "draft" : "published" });
    } finally {
      setPendingId(null);
    }
  }

  async function toggleFeatured(item: PortfolioItem) {
    setPendingId(item.id);
    try {
      await patchItem(item.id, { isFeatured: !item.isFeatured });
    } finally {
      setPendingId(null);
    }
  }

  function startEdit(item: PortfolioItem) {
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
      const res = await fetch(`${API_BASE_URL}/api/admin/portfolio/${id}`, {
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

  async function createProject() {
    setPendingId("new");
    setCreateError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/portfolio`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: newForm.slug.trim(), ...toPayload(newForm) }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error?.message ?? "Create failed");
      }
      const body: { data: PortfolioItem } = await res.json();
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
        <h1 className="text-2xl font-medium text-ink">Portfolio</h1>
        <button
          type="button"
          onClick={() => {
            setCreating((v) => !v);
            setCreateError(null);
          }}
          className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90"
        >
          {creating ? "Cancel" : "+ New project"}
        </button>
      </div>

      {creating && (
        <div className="mb-6 rounded-2xl bg-bg-raised p-4">
          <ProjectFields form={newForm} setForm={setNewForm} includeSlug professions={professions} />
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              disabled={pendingId === "new"}
              onClick={createProject}
              className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90 disabled:opacity-60"
            >
              {pendingId === "new" ? "Creating…" : "Create (as draft)"}
            </button>
            {createError && <p className="text-sm text-[var(--pulse)]">{createError}</p>}
          </div>
        </div>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategoryFilter("all")}
          className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${
            categoryFilter === "all" ? "bg-accent text-[var(--pill-primary-ink)]" : "bg-bg-raised text-muted hover:text-ink"
          }`}
        >
          All
        </button>
        {professions.map((p) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => setCategoryFilter(p.slug)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${
              categoryFilter === p.slug ? "bg-accent text-[var(--pill-primary-ink)]" : "bg-bg-raised text-muted hover:text-ink"
            }`}
          >
            {p.titleEn}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        {(items ?? [])
          .filter((item) => categoryFilter === "all" || item.categories.includes(categoryFilter))
          .map((item) => {
          const isEditing = editingId === item.id;
          return (
            <div key={item.id} className="rounded-2xl bg-bg-raised p-4">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{item.title}</p>
                  <p className="truncate text-sm text-muted">
                    {item.categories.join(", ")} · {item.techStack.join(", ")}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  {item.isFeatured && (
                    <span className="rounded-full bg-[var(--pill-secondary-bg)] px-3 py-1 text-xs font-medium text-accent">★ Home</span>
                  )}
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
                    onClick={() => toggleFeatured(item)}
                    className="rounded-full border border-line-soft px-3 py-1.5 text-sm text-ink hover:border-accent hover:text-accent disabled:opacity-50"
                  >
                    {item.isFeatured ? "Unfeature" : "Feature on home"}
                  </button>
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
                  <ProjectFields form={form} setForm={setForm} professions={professions} />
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
        {items && items.length === 0 && <p className="text-muted">No portfolio items yet.</p>}
      </div>
    </div>
  );
}
