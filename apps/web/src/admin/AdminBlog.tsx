// Maqolalar ro'yxati (/admin/blog): holat, bo'lim va sarlavha bo'yicha filtr, chop etish va o'chirish.
// Tuzilishi eski blogdagi DashPost.jsx'dan olingan.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Pencil, Plus, Search, Send, Trash2, Undo2 } from "lucide-react";
import { request, type PostStatus, type PostSummary } from "./blog/api";
import { ConfirmDialog } from "./ui/ConfirmDialog";
import { adminCategoryLabel, formatDay } from "./ui/format";
import { RowMenu } from "./ui/RowMenu";

const TABS = [
  { value: "all", label: "Hammasi" },
  { value: "published", label: "Chop etilgan" },
  { value: "draft", label: "Qoralama" },
] as const;

const SORTS = {
  updated: { label: "Oxirgi o'zgargan", compare: (a: PostSummary, b: PostSummary) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt) },
  created: { label: "Yangi yaratilgan", compare: (a: PostSummary, b: PostSummary) => Date.parse(b.createdAt) - Date.parse(a.createdAt) },
  views: { label: "Ko'p o'qilgan", compare: (a: PostSummary, b: PostSummary) => b.views - a.views },
  title: { label: "Nomi (A-Z)", compare: (a: PostSummary, b: PostSummary) => a.title.localeCompare(b.title) },
};
type SortKey = keyof typeof SORTS;

const CONFIRM = {
  publish: { title: "Maqolani chop etasizmi?", text: "saytda hamma uchun ochiladi.", action: "Ha, chop etish" },
  unpublish: { title: "Qoralamaga qaytarasizmi?", text: "saytdan yashiriladi, havolasi vaqtincha ishlamaydi.", action: "Ha, qaytarish" },
  delete: { title: "Maqolani o'chirasizmi?", text: "butunlay o'chadi, uni qaytarib bo'lmaydi.", action: "Ha, o'chirish" },
};

export function AdminBlog() {
  const [posts, setPosts] = useState<PostSummary[] | null>(null);
  const [tab, setTab] = useState<"all" | PostStatus>("all");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<SortKey>("updated");
  const [confirm, setConfirm] = useState<{ kind: keyof typeof CONFIRM; post: PostSummary } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    request<PostSummary[]>("/api/admin/blog")
      .then(setPosts)
      .catch(() => setError("Maqolalar ro'yxatini yuklab bo'lmadi. Sahifani yangilab ko'ring."));
  }, []);

  async function runConfirmed() {
    if (!confirm) return;
    const { kind, post } = confirm;
    setBusy(true);
    setError(null);
    try {
      if (kind === "delete") {
        // Rasm fayllari ataylab qoladi: ular boshqa maqolada ham ishlatilgan bo'lishi mumkin.
        await request(`/api/admin/blog/${post.id}`, "DELETE");
        setPosts((prev) => prev?.filter((p) => p.id !== post.id) ?? prev);
      } else {
        const saved = await request<PostSummary>(`/api/admin/blog/${post.id}`, "PATCH", { status: kind === "publish" ? "published" : "draft" });
        setPosts((prev) => prev?.map((p) => (p.id === post.id ? saved : p)) ?? prev);
      }
    } catch {
      setError("Amal bajarilmadi. Qayta urinib ko'ring.");
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  }

  const all = posts ?? [];
  const labels = all.map((p) => adminCategoryLabel(p.category));
  const categories = [...new Set(labels)].sort();
  const q = query.trim().toLowerCase();
  const visible = all
    .filter(
      (p) =>
        (tab === "all" || p.status === tab) &&
        (category === "all" || adminCategoryLabel(p.category) === category) &&
        p.title.toLowerCase().includes(q),
    )
    .sort(SORTS[sort].compare);
  const filtered = q !== "" || category !== "all" || tab !== "all";

  function reset() {
    setQuery("");
    setCategory("all");
    setTab("all");
  }

  return (
    <>
      <div className="adm-filters">
        <label className="adm-search">
          <Search aria-hidden="true" />
          <input type="search" className="adm-input" placeholder="Sarlavha bo'yicha qidirish" aria-label="Maqola qidirish" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <select className="adm-input" aria-label="Bo'lim" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">Barcha bo'limlar</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c} ({labels.filter((label) => label === c).length})
            </option>
          ))}
        </select>
        <select className="adm-input" aria-label="Saralash" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
          {Object.entries(SORTS).map(([key, { label }]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        <Link to="/admin/blog/new" className="adm-btn primary">
          <Plus aria-hidden="true" /> Yangi maqola
        </Link>
      </div>

      <div className="adm-tabs" role="group" aria-label="Maqola holati">
        {TABS.map((t) => (
          <button key={t.value} type="button" className="adm-tab" aria-pressed={tab === t.value} onClick={() => setTab(t.value)}>
            {t.label}
            <span>{t.value === "all" ? all.length : all.filter((p) => p.status === t.value).length}</span>
          </button>
        ))}
      </div>

      {error && (
        <p className="adm-notice danger mb-3" role="alert">
          <span>{error}</span>
        </p>
      )}

      <section className="adm-card">
        {visible.length > 0 ? (
          <table className="adm-table">
            <thead>
              <tr>
                <th>Sarlavha</th>
                <th>Holat</th>
                <th>Bo'lim</th>
                <th className="num">Ko'rishlar</th>
                <th className="num">{sort === "created" ? "Yaratilgan" : "O'zgargan"}</th>
                <th aria-label="Amallar" />
              </tr>
            </thead>
            <tbody>
              {visible.map((post) => {
                const published = post.status === "published";
                return (
                  <tr key={post.id} data-post-id={post.id}>
                    <td>
                      <div className="adm-title-cell">
                        {post.coverImage ? <img className="adm-thumb" src={post.coverImage} alt="" loading="lazy" /> : <span className="adm-thumb" aria-hidden="true" />}
                        <Link to={`/admin/blog/${post.id}`}>{post.title}</Link>
                      </div>
                    </td>
                    <td>
                      <span className={`adm-badge ${published ? "ok" : "warn"}`}>{published ? "Chop etilgan" : "Qoralama"}</span>
                    </td>
                    <td className="hide-sm">{adminCategoryLabel(post.category)}</td>
                    <td className="num hide-sm">{post.views}</td>
                    <td className="num">{formatDay(sort === "created" ? post.createdAt : post.updatedAt)}</td>
                    <td>
                      <div className="adm-row-actions">
                        <Link to={`/admin/blog/${post.id}`} className="adm-btn icon ghost hide-sm" aria-label="Tahrirlash" title="Tahrirlash">
                          <Pencil aria-hidden="true" />
                        </Link>
                        <RowMenu label="Boshqa amallar">
                          {published && (
                            <a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer">
                              <ExternalLink aria-hidden="true" /> Saytda ko'rish
                            </a>
                          )}
                          <button type="button" onClick={() => setConfirm({ kind: published ? "unpublish" : "publish", post })}>
                            {published ? <Undo2 aria-hidden="true" /> : <Send aria-hidden="true" />}
                            {published ? "Qoralamaga qaytarish" : "Chop etish"}
                          </button>
                          <button type="button" className="danger" onClick={() => setConfirm({ kind: "delete", post })}>
                            <Trash2 aria-hidden="true" /> O'chirish
                          </button>
                        </RowMenu>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="adm-empty">
            <p>{!posts ? (error ? "Ro'yxat yuklanmadi." : "Yuklanmoqda…") : filtered ? "Hech narsa topilmadi." : "Hali maqola yo'q."}</p>
            {posts && filtered && (
              <button type="button" className="adm-btn mt-3" onClick={reset}>
                Filtrlarni tozalash
              </button>
            )}
          </div>
        )}
      </section>

      {confirm && (
        <ConfirmDialog
          title={CONFIRM[confirm.kind].title}
          text={`«${confirm.post.title}» ${CONFIRM[confirm.kind].text}`}
          action={CONFIRM[confirm.kind].action}
          danger={confirm.kind === "delete"}
          busy={busy}
          onConfirm={() => void runConfirmed()}
          onClose={() => setConfirm(null)}
        />
      )}
    </>
  );
}
