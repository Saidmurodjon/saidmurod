import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import type { OrcidSyncResult, EducationStageRecord, ProfileLink, Publication, ResearchProfileRecord } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";
import { request } from "./blog/api";

type FormLocale = "Uz" | "En" | "Ru";
const FORM_LOCALES: FormLocale[] = ["Uz", "En", "Ru"];

const fieldClass =
  "w-full rounded-xl border border-line-soft bg-bg px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-muted focus:border-accent";

function LocaleTabs({ tab, setTab }: { tab: FormLocale; setTab: (tab: FormLocale) => void }) {
  return (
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
  );
}

function SectionHeading({ children }: { children: string }) {
  return <h2 className="mb-4 text-lg font-medium text-ink">{children}</h2>;
}

// ---------------------------------------------------------------------------
// Profile — a single singleton record, edited as one form (no publish toggle,
// no create/delete: it's the site owner's identity info, always live).
// ---------------------------------------------------------------------------

interface ProfileForm {
  introUz: string;
  introEn: string;
  introRu: string;
}

function toProfileForm(r: ResearchProfileRecord): ProfileForm {
  return {
    introUz: r.introUz,
    introEn: r.introEn,
    introRu: r.introRu,
  };
}

function ProfileSection() {
  const [form, setForm] = useState<ProfileForm | null>(null);
  const [tab, setTab] = useState<FormLocale>("Uz");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/admin/research-profile`, { credentials: "include" })
      .then((res) => res.json())
      .then((body: { data: ResearchProfileRecord }) => setForm(toProfileForm(body.data)));
  }, []);

  async function save() {
    if (!form) return;
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/research-profile`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error?.message ?? "Saqlab bo'lmadi");
      }
      const body: { data: ResearchProfileRecord } = await res.json();
      setForm(toProfileForm(body.data));
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Saqlab bo'lmadi");
    } finally {
      setSaving(false);
    }
  }

  if (!form) return <p className="text-muted">Yuklanmoqda…</p>;

  const get = (base: "intro"): string => form[`${base}${tab}` as keyof ProfileForm] as string;
  const set = (base: "intro") => (value: string) => setForm({ ...form, [`${base}${tab}`]: value });

  return (
    <div className="rounded-2xl bg-bg-raised p-4">
      <LocaleTabs tab={tab} setTab={setTab} />
      <div className="mt-3 flex flex-col gap-3">
        <textarea
          value={get("intro")}
          onChange={(e) => set("intro")(e.target.value)}
          placeholder={`Kirish matni (${tab})`}
          rows={3}
          className={fieldClass}
        />
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={save}
            className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90 disabled:opacity-60"
          >
            {saving ? "Saqlanmoqda…" : "Saqlash"}
          </button>
          {saved && <p className="text-sm text-accent">Saqlandi.</p>}
          {error && <p className="text-sm text-[var(--pulse)]">{error}</p>}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Profile links (Google Scholar / ORCID / Scopus / Web of Science / ...)
// ---------------------------------------------------------------------------

interface LinkForm {
  label: string;
  href: string;
  mono: string;
  tone: "accent" | "pulse";
  sub: string;
}

const EMPTY_LINK_FORM: LinkForm = { label: "", href: "", mono: "", tone: "accent", sub: "" };

function toLinkForm(l: ProfileLink): LinkForm {
  return { label: l.label, href: l.href, mono: l.mono, tone: l.tone, sub: l.sub ?? "" };
}

function toLinkPayload(f: LinkForm) {
  return { label: f.label, href: f.href, mono: f.mono, tone: f.tone, sub: f.sub.trim() || null };
}

function LinkFields({ form, setForm }: { form: LinkForm; setForm: (form: LinkForm) => void }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="Nomi, masalan Google Scholar" className={fieldClass} />
        <input value={form.mono} onChange={(e) => setForm({ ...form, mono: e.target.value })} placeholder="Belgi, masalan GS" maxLength={3} className={fieldClass} />
        <select value={form.tone} onChange={(e) => setForm({ ...form, tone: e.target.value as "accent" | "pulse" })} className={fieldClass}>
          <option value="accent">accent</option>
          <option value="pulse">pulse</option>
        </select>
      </div>
      <input value={form.href} onChange={(e) => setForm({ ...form, href: e.target.value })} placeholder="https://…" className={fieldClass} />
      <input value={form.sub} onChange={(e) => setForm({ ...form, sub: e.target.value })} placeholder="Qo'shimcha yozuv, masalan ORCID raqami (ixtiyoriy)" className={fieldClass} />
    </div>
  );
}

function ProfileLinksSection() {
  const [items, setItems] = useState<ProfileLink[] | null>(null);
  const [pendingId, setPendingId] = useState<number | "new" | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<LinkForm | null>(null);
  const [creating, setCreating] = useState(false);
  const [newForm, setNewForm] = useState<LinkForm>(EMPTY_LINK_FORM);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/admin/research-links`, { credentials: "include" })
      .then((res) => res.json())
      .then((body: { data: ProfileLink[] }) => setItems(body.data));
  }, []);

  async function patchItem(id: number, patch: Record<string, unknown>) {
    const res = await fetch(`${API_BASE_URL}/api/admin/research-links/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      throw new Error(body?.error?.message ?? "Saqlab bo'lmadi");
    }
    const body: { data: ProfileLink } = await res.json();
    setItems((prev) => prev?.map((it) => (it.id === id ? body.data : it)) ?? prev);
  }

  async function toggleStatus(item: ProfileLink) {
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
      await patchItem(id, toLinkPayload(form));
      setEditingId(null);
      setForm(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Saqlab bo'lmadi");
    } finally {
      setPendingId(null);
    }
  }

  async function deleteItem(id: number) {
    setPendingId(id);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/research-links/${id}`, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("O'chirib bo'lmadi");
      setItems((prev) => prev?.filter((it) => it.id !== id) ?? prev);
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "O'chirib bo'lmadi");
    } finally {
      setPendingId(null);
    }
  }

  async function createItem() {
    setPendingId("new");
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/research-links`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toLinkPayload(newForm)),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error?.message ?? "Yaratib bo'lmadi");
      }
      const body: { data: ProfileLink } = await res.json();
      setItems((prev) => [...(prev ?? []), body.data]);
      setCreating(false);
      setNewForm(EMPTY_LINK_FORM);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Yaratib bo'lmadi");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm text-muted">Google Scholar, ORCID, Scopus, Web of Science va boshqalar</p>
        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90"
        >
          {creating ? "Bekor qilish" : "+ Yangi havola"}
        </button>
      </div>

      {creating && (
        <div className="mb-4 rounded-2xl bg-bg-raised p-4">
          <LinkFields form={newForm} setForm={setNewForm} />
          <button
            type="button"
            disabled={pendingId === "new"}
            onClick={createItem}
            className="mt-3 rounded-full bg-accent px-5 py-2 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90 disabled:opacity-60"
          >
            {pendingId === "new" ? "Yaratilmoqda…" : "Yaratish (qoralama)"}
          </button>
        </div>
      )}

      {error && <p className="mb-3 text-sm text-[var(--pulse)]">{error}</p>}

      <div className="flex flex-col gap-3">
        {(items ?? []).map((item) => {
          const isEditing = editingId === item.id;
          return (
            <div key={item.id} className="rounded-2xl bg-bg-raised p-4">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{item.label}</p>
                  <p className="truncate text-sm text-muted">{item.sub ?? item.href}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`adm-badge ${item.status === "published" ? "ok" : "warn"}`}>
                    {item.status === "published" ? "Chop etilgan" : "Qoralama"}
                  </span>
                  <button
                    type="button"
                    disabled={pendingId === item.id}
                    onClick={() => toggleStatus(item)}
                    className="rounded-full border border-line-soft px-3 py-1.5 text-sm text-ink hover:border-accent hover:text-accent disabled:opacity-50"
                  >
                    {item.status === "published" ? "Qoralamaga qaytarish" : "Chop etish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (isEditing) {
                        setEditingId(null);
                        setForm(null);
                      } else {
                        setEditingId(item.id);
                        setForm(toLinkForm(item));
                      }
                    }}
                    className="rounded-full border border-line-soft px-3 py-1.5 text-sm text-ink hover:border-accent hover:text-accent"
                  >
                    {isEditing ? "Bekor qilish" : "Tahrirlash"}
                  </button>
                  {confirmDeleteId === item.id ? (
                    <button
                      type="button"
                      disabled={pendingId === item.id}
                      onClick={() => deleteItem(item.id)}
                      className="rounded-full bg-[var(--pulse)] px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
                    >
                      Ha, o'chirish
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="rounded-full border border-line-soft px-3 py-1.5 text-sm text-[var(--pulse)] hover:border-[var(--pulse)]"
                    >
                      O'chirish
                    </button>
                  )}
                </div>
              </div>
              {isEditing && form && (
                <div className="mt-4 border-t border-line-soft pt-4">
                  <LinkFields form={form} setForm={setForm} />
                  <button
                    type="button"
                    disabled={pendingId === item.id}
                    onClick={() => saveEdit(item.id)}
                    className="mt-3 rounded-full bg-accent px-5 py-2 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90 disabled:opacity-60"
                  >
                    {pendingId === item.id ? "Saqlanmoqda…" : "Saqlash"}
                  </button>
                </div>
              )}
            </div>
          );
        })}
        {items === null && <p className="text-muted">Yuklanmoqda…</p>}
        {items && items.length === 0 && <p className="text-muted">Hali havola yo'q.</p>}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Education stages — this is where the admin adds the missing school/lyceum
// stages (no real data was invented for them; they start out empty).
// ---------------------------------------------------------------------------

interface StageForm {
  slug: string;
  labelUz: string;
  labelEn: string;
  labelRu: string;
  descriptionUz: string;
  descriptionEn: string;
  descriptionRu: string;
  year: string;
  ongoing: boolean;
}

const EMPTY_STAGE_FORM: StageForm = {
  slug: "",
  labelUz: "",
  labelEn: "",
  labelRu: "",
  descriptionUz: "",
  descriptionEn: "",
  descriptionRu: "",
  year: "",
  ongoing: false,
};

function toStageForm(s: EducationStageRecord): StageForm {
  return {
    slug: s.slug,
    labelUz: s.labelUz,
    labelEn: s.labelEn,
    labelRu: s.labelRu,
    descriptionUz: s.descriptionUz,
    descriptionEn: s.descriptionEn,
    descriptionRu: s.descriptionRu,
    year: s.year ?? "",
    ongoing: s.ongoing,
  };
}

function toStagePayload(f: StageForm) {
  return {
    labelUz: f.labelUz,
    labelEn: f.labelEn,
    labelRu: f.labelRu,
    descriptionUz: f.descriptionUz,
    descriptionEn: f.descriptionEn,
    descriptionRu: f.descriptionRu,
    year: f.year.trim() || null,
    ongoing: f.ongoing,
  };
}

function StageFields({ form, setForm, includeSlug }: { form: StageForm; setForm: (form: StageForm) => void; includeSlug?: boolean }) {
  const [tab, setTab] = useState<FormLocale>("Uz");
  const get = (base: "label" | "description"): string => form[`${base}${tab}` as keyof StageForm] as string;
  const set = (base: "label" | "description") => (value: string) => setForm({ ...form, [`${base}${tab}`]: value });

  return (
    <div className="flex flex-col gap-3">
      {includeSlug && (
        <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="Slug, masalan school, lyceum" className={fieldClass} />
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <input value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} placeholder="Yil, masalan 2019 yoki 2017–2019" className={fieldClass} />
        <label className="flex items-center gap-2 rounded-xl border border-line-soft px-3.5 text-sm text-ink">
          <input type="checkbox" checked={form.ongoing} onChange={(e) => setForm({ ...form, ongoing: e.target.checked })} />
          Davom etmoqda
        </label>
      </div>
      <LocaleTabs tab={tab} setTab={setTab} />
      <input value={get("label")} onChange={(e) => set("label")(e.target.value)} placeholder={`Nomi (${tab}), masalan Bakalavr`} className={fieldClass} />
      <textarea
        value={get("description")}
        onChange={(e) => set("description")(e.target.value)}
        placeholder={`Tavsif (${tab})`}
        rows={2}
        className={fieldClass}
      />
    </div>
  );
}

function EducationStagesSection() {
  const [items, setItems] = useState<EducationStageRecord[] | null>(null);
  const [pendingId, setPendingId] = useState<number | "new" | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<StageForm | null>(null);
  const [creating, setCreating] = useState(false);
  const [newForm, setNewForm] = useState<StageForm>(EMPTY_STAGE_FORM);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/admin/education-stages`, { credentials: "include" })
      .then((res) => res.json())
      .then((body: { data: EducationStageRecord[] }) => setItems(body.data));
  }, []);

  async function patchItem(id: number, patch: Record<string, unknown>) {
    const res = await fetch(`${API_BASE_URL}/api/admin/education-stages/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      throw new Error(body?.error?.message ?? "Saqlab bo'lmadi");
    }
    const body: { data: EducationStageRecord } = await res.json();
    setItems((prev) => prev?.map((it) => (it.id === id ? body.data : it)) ?? prev);
  }

  async function toggleStatus(item: EducationStageRecord) {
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
      await patchItem(id, toStagePayload(form));
      setEditingId(null);
      setForm(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Saqlab bo'lmadi");
    } finally {
      setPendingId(null);
    }
  }

  async function deleteItem(id: number) {
    setPendingId(id);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/education-stages/${id}`, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("O'chirib bo'lmadi");
      setItems((prev) => prev?.filter((it) => it.id !== id) ?? prev);
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "O'chirib bo'lmadi");
    } finally {
      setPendingId(null);
    }
  }

  async function createItem() {
    setPendingId("new");
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/education-stages`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: newForm.slug.trim(), ...toStagePayload(newForm) }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error?.message ?? "Yaratib bo'lmadi");
      }
      const body: { data: EducationStageRecord } = await res.json();
      setItems((prev) => [...(prev ?? []), body.data]);
      setCreating(false);
      setNewForm(EMPTY_STAGE_FORM);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Yaratib bo'lmadi");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm text-muted">Maktab, litsey, bakalavr, magistr, PhD</p>
        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90"
        >
          {creating ? "Bekor qilish" : "+ Yangi bosqich"}
        </button>
      </div>

      {creating && (
        <div className="mb-4 rounded-2xl bg-bg-raised p-4">
          <StageFields form={newForm} setForm={setNewForm} includeSlug />
          <button
            type="button"
            disabled={pendingId === "new"}
            onClick={createItem}
            className="mt-3 rounded-full bg-accent px-5 py-2 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90 disabled:opacity-60"
          >
            {pendingId === "new" ? "Yaratilmoqda…" : "Yaratish (qoralama)"}
          </button>
        </div>
      )}

      {error && <p className="mb-3 text-sm text-[var(--pulse)]">{error}</p>}

      <div className="flex flex-col gap-3">
        {(items ?? []).map((item) => {
          const isEditing = editingId === item.id;
          return (
            <div key={item.id} className="rounded-2xl bg-bg-raised p-4">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{item.labelEn}</p>
                  <p className="truncate text-sm text-muted">
                    {item.slug} {item.year ? `· ${item.year}` : ""} {item.ongoing ? "· davom etmoqda" : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`adm-badge ${item.status === "published" ? "ok" : "warn"}`}>
                    {item.status === "published" ? "Chop etilgan" : "Qoralama"}
                  </span>
                  <button
                    type="button"
                    disabled={pendingId === item.id}
                    onClick={() => toggleStatus(item)}
                    className="rounded-full border border-line-soft px-3 py-1.5 text-sm text-ink hover:border-accent hover:text-accent disabled:opacity-50"
                  >
                    {item.status === "published" ? "Qoralamaga qaytarish" : "Chop etish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (isEditing) {
                        setEditingId(null);
                        setForm(null);
                      } else {
                        setEditingId(item.id);
                        setForm(toStageForm(item));
                      }
                    }}
                    className="rounded-full border border-line-soft px-3 py-1.5 text-sm text-ink hover:border-accent hover:text-accent"
                  >
                    {isEditing ? "Bekor qilish" : "Tahrirlash"}
                  </button>
                  {confirmDeleteId === item.id ? (
                    <button
                      type="button"
                      disabled={pendingId === item.id}
                      onClick={() => deleteItem(item.id)}
                      className="rounded-full bg-[var(--pulse)] px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
                    >
                      Ha, o'chirish
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="rounded-full border border-line-soft px-3 py-1.5 text-sm text-[var(--pulse)] hover:border-[var(--pulse)]"
                    >
                      O'chirish
                    </button>
                  )}
                </div>
              </div>
              {isEditing && form && (
                <div className="mt-4 border-t border-line-soft pt-4">
                  <StageFields form={form} setForm={setForm} />
                  <button
                    type="button"
                    disabled={pendingId === item.id}
                    onClick={() => saveEdit(item.id)}
                    className="mt-3 rounded-full bg-accent px-5 py-2 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90 disabled:opacity-60"
                  >
                    {pendingId === item.id ? "Saqlanmoqda…" : "Saqlash"}
                  </button>
                </div>
              )}
            </div>
          );
        })}
        {items === null && <p className="text-muted">Yuklanmoqda…</p>}
        {items && items.length === 0 && <p className="text-muted">Hali bosqich yo'q.</p>}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Publications
// ---------------------------------------------------------------------------

interface PublicationForm {
  title: string;
  authors: string;
  venue: string;
  year: string;
  url: string;
  citationCount: string;
}

const EMPTY_PUBLICATION_FORM: PublicationForm = { title: "", authors: "", venue: "", year: "", url: "", citationCount: "0" };

function toPublicationForm(p: Publication): PublicationForm {
  return {
    title: p.title,
    authors: p.authors,
    venue: p.venue,
    year: String(p.year),
    url: p.url ?? "",
    citationCount: String(p.citationCount ?? 0),
  };
}

function toPublicationPayload(f: PublicationForm) {
  return {
    title: f.title,
    authors: f.authors,
    venue: f.venue,
    year: Number(f.year) || new Date().getFullYear(),
    url: f.url.trim() || null,
    citationCount: Number(f.citationCount) || 0,
  };
}

function PublicationFields({ form, setForm }: { form: PublicationForm; setForm: (form: PublicationForm) => void }) {
  return (
    <div className="flex flex-col gap-3">
      <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Nomi" className={fieldClass} />
      <input value={form.authors} onChange={(e) => setForm({ ...form, authors: e.target.value })} placeholder="Mualliflar" className={fieldClass} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} placeholder="Jurnal yoki konferensiya" className={fieldClass} />
        <input value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} placeholder="Yil" type="number" className={fieldClass} />
        <input
          value={form.citationCount}
          onChange={(e) => setForm({ ...form, citationCount: e.target.value })}
          placeholder="Iqtiboslar soni"
          type="number"
          className={fieldClass}
        />
      </div>
      <input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="Havola (ixtiyoriy)" className={fieldClass} />
    </div>
  );
}

function PublicationsSection() {
  const [items, setItems] = useState<Publication[] | null>(null);
  const [pendingId, setPendingId] = useState<number | "new" | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<PublicationForm | null>(null);
  const [creating, setCreating] = useState(false);
  const [newForm, setNewForm] = useState<PublicationForm>(EMPTY_PUBLICATION_FORM);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [syncing, setSyncing] = useState(false);
  const [syncNote, setSyncNote] = useState<string | null>(null);

  useEffect(() => {
    void request<Publication[]>("/api/admin/publications").then(setItems);
  }, []);

  // Server buni har kuni o'zi ham qiladi; tugma yangi maqolani kutmaslik uchun.
  async function syncOrcid() {
    setSyncing(true);
    setError(null);
    setSyncNote(null);
    try {
      const { found, added, updated } = await request<OrcidSyncResult>("/api/admin/publications/sync", "POST");
      setItems(await request<Publication[]>("/api/admin/publications"));
      setSyncNote(`ORCID'da ${found} ta maqola bor. Yangi qo'shildi: ${added.length}, to'ldirildi: ${updated}.`);
    } catch {
      setError("ORCID'dan olib bo'lmadi. Birozdan keyin qayta urinib ko'ring.");
    } finally {
      setSyncing(false);
    }
  }

  async function patchItem(id: number, patch: Record<string, unknown>) {
    const res = await fetch(`${API_BASE_URL}/api/admin/publications/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      throw new Error(body?.error?.message ?? "Saqlab bo'lmadi");
    }
    const body: { data: Publication } = await res.json();
    setItems((prev) => prev?.map((it) => (it.id === id ? body.data : it)) ?? prev);
  }

  async function toggleStatus(item: Publication) {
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
      await patchItem(id, toPublicationPayload(form));
      setEditingId(null);
      setForm(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Saqlab bo'lmadi");
    } finally {
      setPendingId(null);
    }
  }

  async function deleteItem(id: number) {
    setPendingId(id);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/publications/${id}`, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("O'chirib bo'lmadi");
      setItems((prev) => prev?.filter((it) => it.id !== id) ?? prev);
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "O'chirib bo'lmadi");
    } finally {
      setPendingId(null);
    }
  }

  async function createItem() {
    setPendingId("new");
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/publications`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toPublicationPayload(newForm)),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error?.message ?? "Yaratib bo'lmadi");
      }
      const body: { data: Publication } = await res.json();
      setItems((prev) => [...(prev ?? []), body.data]);
      setCreating(false);
      setNewForm(EMPTY_PUBLICATION_FORM);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Yaratib bo'lmadi");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-sm text-muted">
          Yangi maqolalar har kuni ORCID'dan o'zi qo'shiladi. Saytda ko'rinmasligi kerak bo'lsa, uni o'chirmang, qoralamaga qaytaring: o'chirilgani ertasiga qayta qo'shiladi.
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="adm-btn" disabled={syncing} onClick={() => void syncOrcid()}>
            <RefreshCw aria-hidden="true" className={syncing ? "animate-spin motion-reduce:animate-none" : ""} />
            {syncing ? "Olinmoqda…" : "ORCID'dan yangilash"}
          </button>
          <button type="button" className="adm-btn primary" onClick={() => setCreating((v) => !v)}>
            {creating ? "Bekor qilish" : "+ Yangi nashr"}
          </button>
        </div>
      </div>

      {creating && (
        <div className="mb-4 rounded-2xl bg-bg-raised p-4">
          <PublicationFields form={newForm} setForm={setNewForm} />
          <button
            type="button"
            disabled={pendingId === "new"}
            onClick={createItem}
            className="mt-3 rounded-full bg-accent px-5 py-2 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90 disabled:opacity-60"
          >
            {pendingId === "new" ? "Yaratilmoqda…" : "Yaratish (qoralama)"}
          </button>
        </div>
      )}

      {syncNote && <p role="status" className="adm-notice mb-3">{syncNote}</p>}
      {error && <p className="mb-3 text-sm text-[var(--pulse)]">{error}</p>}

      <div className="flex flex-col gap-3">
        {(items ?? []).map((item) => {
          const isEditing = editingId === item.id;
          return (
            <div key={item.id} className="rounded-2xl bg-bg-raised p-4">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{item.title}</p>
                  <p className="truncate text-sm text-muted">
                    {item.venue} · {item.year}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`adm-badge ${item.status === "published" ? "ok" : "warn"}`}>
                    {item.status === "published" ? "Chop etilgan" : "Qoralama"}
                  </span>
                  <button
                    type="button"
                    disabled={pendingId === item.id}
                    onClick={() => toggleStatus(item)}
                    className="rounded-full border border-line-soft px-3 py-1.5 text-sm text-ink hover:border-accent hover:text-accent disabled:opacity-50"
                  >
                    {item.status === "published" ? "Qoralamaga qaytarish" : "Chop etish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (isEditing) {
                        setEditingId(null);
                        setForm(null);
                      } else {
                        setEditingId(item.id);
                        setForm(toPublicationForm(item));
                      }
                    }}
                    className="rounded-full border border-line-soft px-3 py-1.5 text-sm text-ink hover:border-accent hover:text-accent"
                  >
                    {isEditing ? "Bekor qilish" : "Tahrirlash"}
                  </button>
                  {confirmDeleteId === item.id ? (
                    <button
                      type="button"
                      disabled={pendingId === item.id}
                      onClick={() => deleteItem(item.id)}
                      className="rounded-full bg-[var(--pulse)] px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
                    >
                      Ha, o'chirish
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="rounded-full border border-line-soft px-3 py-1.5 text-sm text-[var(--pulse)] hover:border-[var(--pulse)]"
                    >
                      O'chirish
                    </button>
                  )}
                </div>
              </div>
              {isEditing && form && (
                <div className="mt-4 border-t border-line-soft pt-4">
                  <PublicationFields form={form} setForm={setForm} />
                  <button
                    type="button"
                    disabled={pendingId === item.id}
                    onClick={() => saveEdit(item.id)}
                    className="mt-3 rounded-full bg-accent px-5 py-2 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90 disabled:opacity-60"
                  >
                    {pendingId === item.id ? "Saqlanmoqda…" : "Saqlash"}
                  </button>
                </div>
              )}
            </div>
          );
        })}
        {items === null && <p className="text-muted">Yuklanmoqda…</p>}
        {items && items.length === 0 && <p className="text-muted">Hali nashr yo'q.</p>}
      </div>
    </div>
  );
}

export function AdminResearch() {
  return (
    <div>

      <div className="mb-10">
        <SectionHeading>Profil</SectionHeading>
        <ProfileSection />
      </div>

      <div className="mb-10">
        <SectionHeading>Profil havolalari</SectionHeading>
        <ProfileLinksSection />
      </div>

      <div className="mb-10">
        <SectionHeading>Ta'lim bosqichlari</SectionHeading>
        <EducationStagesSection />
      </div>

      <div>
        <SectionHeading>Nashrlar</SectionHeading>
        <PublicationsSection />
      </div>
    </div>
  );
}
