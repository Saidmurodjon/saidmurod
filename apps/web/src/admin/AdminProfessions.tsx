import { useEffect, useState } from "react";
import type { ProfessionRecord } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";
import { PROFESSION_ICON_KEYS } from "../data/professionIcons";

type FormLocale = "Uz" | "En" | "Ru";
const FORM_LOCALES: FormLocale[] = ["Uz", "En", "Ru"];

interface ProfessionForm {
  slug: string;
  icon: string;
  ctaPath: string;
  sortOrder: string;
  titleUz: string;
  titleEn: string;
  titleRu: string;
  shortDescriptionUz: string;
  shortDescriptionEn: string;
  shortDescriptionRu: string;
  detailIntroUz: string;
  detailIntroEn: string;
  detailIntroRu: string;
  skillsLabelUz: string;
  skillsLabelEn: string;
  skillsLabelRu: string;
  skillsUz: string[];
  skillsEn: string[];
  skillsRu: string[];
  noteUz: string;
  noteEn: string;
  noteRu: string;
  ctaLabelUz: string;
  ctaLabelEn: string;
  ctaLabelRu: string;
}

const EMPTY_FORM: ProfessionForm = {
  slug: "",
  icon: PROFESSION_ICON_KEYS[0] ?? "code",
  ctaPath: "",
  sortOrder: "0",
  titleUz: "",
  titleEn: "",
  titleRu: "",
  shortDescriptionUz: "",
  shortDescriptionEn: "",
  shortDescriptionRu: "",
  detailIntroUz: "",
  detailIntroEn: "",
  detailIntroRu: "",
  skillsLabelUz: "",
  skillsLabelEn: "",
  skillsLabelRu: "",
  skillsUz: [],
  skillsEn: [],
  skillsRu: [],
  noteUz: "",
  noteEn: "",
  noteRu: "",
  ctaLabelUz: "",
  ctaLabelEn: "",
  ctaLabelRu: "",
};

function toForm(item: ProfessionRecord): ProfessionForm {
  return {
    slug: item.slug,
    icon: item.icon,
    ctaPath: item.ctaPath ?? "",
    sortOrder: String(item.sortOrder),
    titleUz: item.titleUz,
    titleEn: item.titleEn,
    titleRu: item.titleRu,
    shortDescriptionUz: item.shortDescriptionUz,
    shortDescriptionEn: item.shortDescriptionEn,
    shortDescriptionRu: item.shortDescriptionRu,
    detailIntroUz: item.detailIntroUz,
    detailIntroEn: item.detailIntroEn,
    detailIntroRu: item.detailIntroRu,
    skillsLabelUz: item.skillsLabelUz ?? "",
    skillsLabelEn: item.skillsLabelEn ?? "",
    skillsLabelRu: item.skillsLabelRu ?? "",
    skillsUz: item.skillsUz,
    skillsEn: item.skillsEn,
    skillsRu: item.skillsRu,
    noteUz: item.noteUz ?? "",
    noteEn: item.noteEn ?? "",
    noteRu: item.noteRu ?? "",
    ctaLabelUz: item.ctaLabelUz ?? "",
    ctaLabelEn: item.ctaLabelEn ?? "",
    ctaLabelRu: item.ctaLabelRu ?? "",
  };
}

function toPayload(form: ProfessionForm) {
  return {
    icon: form.icon,
    ctaPath: form.ctaPath.trim() || null,
    sortOrder: Number(form.sortOrder) || 0,
    titleUz: form.titleUz,
    titleEn: form.titleEn,
    titleRu: form.titleRu,
    shortDescriptionUz: form.shortDescriptionUz,
    shortDescriptionEn: form.shortDescriptionEn,
    shortDescriptionRu: form.shortDescriptionRu,
    detailIntroUz: form.detailIntroUz,
    detailIntroEn: form.detailIntroEn,
    detailIntroRu: form.detailIntroRu,
    skillsLabelUz: form.skillsLabelUz.trim() || null,
    skillsLabelEn: form.skillsLabelEn.trim() || null,
    skillsLabelRu: form.skillsLabelRu.trim() || null,
    skillsUz: form.skillsUz,
    skillsEn: form.skillsEn,
    skillsRu: form.skillsRu,
    noteUz: form.noteUz.trim() || null,
    noteEn: form.noteEn.trim() || null,
    noteRu: form.noteRu.trim() || null,
    ctaLabelUz: form.ctaLabelUz.trim() || null,
    ctaLabelEn: form.ctaLabelEn.trim() || null,
    ctaLabelRu: form.ctaLabelRu.trim() || null,
  };
}

const fieldClass =
  "w-full rounded-xl border border-line-soft bg-bg px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-muted focus:border-accent";

// Add/remove chip editor for one locale's skill list — types a skill,
// Enter (or "Add") appends it as a chip; each chip has its own × to remove.
function SkillEditor({ skills, onChange }: { skills: string[]; onChange: (skills: string[]) => void }) {
  const [draft, setDraft] = useState("");

  function addSkill() {
    const value = draft.trim();
    if (value && !skills.includes(value)) {
      onChange([...skills, value]);
    }
    setDraft("");
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-1.5">
        {skills.map((skill) => (
          <span key={skill} className="flex items-center gap-1.5 rounded-full bg-bg px-3 py-1 text-xs text-ink">
            {skill}
            <button
              type="button"
              onClick={() => onChange(skills.filter((s) => s !== skill))}
              aria-label={`Remove ${skill}`}
              className="text-muted hover:text-[var(--pulse)]"
            >
              ×
            </button>
          </span>
        ))}
        {skills.length === 0 && <span className="text-xs text-muted">No skills yet</span>}
      </div>
      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addSkill();
            }
          }}
          placeholder="Type a skill, press Enter"
          className={fieldClass}
        />
        <button
          type="button"
          onClick={addSkill}
          className="shrink-0 rounded-xl border border-line-soft px-3 text-sm text-ink hover:border-accent hover:text-accent"
        >
          Add
        </button>
      </div>
    </div>
  );
}

function ProfessionFields({
  form,
  setForm,
  includeSlug,
}: {
  form: ProfessionForm;
  setForm: (form: ProfessionForm) => void;
  includeSlug?: boolean;
}) {
  const [tab, setTab] = useState<FormLocale>("Uz");
  type LocalizedBase = "title" | "shortDescription" | "detailIntro" | "skillsLabel" | "note" | "ctaLabel";
  const get = (base: LocalizedBase): string => form[`${base}${tab}` as keyof ProfessionForm] as string;
  const set = (base: LocalizedBase) => (value: string) => setForm({ ...form, [`${base}${tab}`]: value });
  const skillsKey = `skills${tab}` as "skillsUz" | "skillsEn" | "skillsRu";
  const skills = form[skillsKey];
  const setSkills = (next: string[]) => setForm({ ...form, [skillsKey]: next });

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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <select value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} className={fieldClass}>
          {PROFESSION_ICON_KEYS.map((icon) => (
            <option key={icon} value={icon}>
              {icon}
            </option>
          ))}
        </select>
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

      <div className="flex gap-1.5 border-b border-line-soft pb-2">
        {FORM_LOCALES.map((locale) => (
          <button
            key={locale}
            type="button"
            onClick={() => setTab(locale)}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              tab === locale ? "bg-accent text-[var(--pill-primary-ink)]" : "bg-bg-raised text-muted hover:text-ink"
            }`}
          >
            {locale.toUpperCase()}
          </button>
        ))}
      </div>

      <input value={get("title")} onChange={(e) => set("title")(e.target.value)} placeholder={`Title (${tab})`} className={fieldClass} />
      <input
        value={get("shortDescription")}
        onChange={(e) => set("shortDescription")(e.target.value)}
        placeholder={`Short description (${tab}) — home card / pill`}
        className={fieldClass}
      />
      <textarea
        value={get("detailIntro")}
        onChange={(e) => set("detailIntro")(e.target.value)}
        placeholder={`Detail page intro paragraph (${tab})`}
        rows={3}
        className={fieldClass}
      />
      <input
        value={get("skillsLabel")}
        onChange={(e) => set("skillsLabel")(e.target.value)}
        placeholder={`Skills section label (${tab}) — optional`}
        className={fieldClass}
      />
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <p className="text-xs text-muted">Skills ({tab})</p>
          {/* Tech-stack style skills (e.g. "React", "PostgreSQL") are usually
              identical across languages — copy instead of retyping per tab. */}
          <div className="flex gap-2">
            {FORM_LOCALES.filter((l) => l !== tab).map((other) => {
              const otherSkills = form[`skills${other}` as "skillsUz" | "skillsEn" | "skillsRu"];
              if (otherSkills.length === 0) return null;
              return (
                <button
                  key={other}
                  type="button"
                  onClick={() => setSkills(otherSkills)}
                  className="text-xs font-medium text-accent hover:underline"
                >
                  Copy from {other.toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>
        <SkillEditor skills={skills} onChange={setSkills} />
      </div>
      <textarea
        value={get("note")}
        onChange={(e) => set("note")(e.target.value)}
        placeholder={`Optional note block (${tab})`}
        rows={2}
        className={fieldClass}
      />
      <input
        value={get("ctaLabel")}
        onChange={(e) => set("ctaLabel")(e.target.value)}
        placeholder={`CTA label (${tab}) — optional`}
        className={fieldClass}
      />
    </div>
  );
}

export function AdminProfessions() {
  const [items, setItems] = useState<ProfessionRecord[] | null>(null);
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
      .then((body: { data: ProfessionRecord[] }) => setItems(body.data));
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
    const body: { data: ProfessionRecord } = await res.json();
    setItems((prev) => prev?.map((it) => (it.id === id ? body.data : it)) ?? prev);
    return body.data;
  }

  async function toggleStatus(item: ProfessionRecord) {
    setPendingId(item.id);
    try {
      await patchItem(item.id, { status: item.status === "published" ? "draft" : "published" });
    } finally {
      setPendingId(null);
    }
  }

  function startEdit(item: ProfessionRecord) {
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
      await patchItem(id, { slug: form.slug, ...toPayload(form) });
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
      const body: { data: ProfessionRecord } = await res.json();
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
                  <p className="truncate font-medium text-ink">{item.titleEn}</p>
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
