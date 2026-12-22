// Blog yozuvlari ro'yxati (/admin/blog): holat bo'yicha filtr, nashr qilish va o'chirish.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { request, type PostStatus, type PostSummary } from "./blog/api";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "draft", label: "Drafts" },
  { value: "published", label: "Published" },
] as const;

const buttonClass =
  "rounded-full border border-line-soft px-3 py-1.5 text-sm text-ink no-underline hover:border-accent hover:text-accent disabled:opacity-50";

const message = (err: unknown) => (err instanceof Error ? err.message : "Request failed");

// O'chirish sahifa ichida tasdiqlanadi (window.confirm emas); rasm fayllari ataylab saqlab qolinadi.
export function AdminBlog() {
  const [posts, setPosts] = useState<PostSummary[] | null>(null);
  const [filter, setFilter] = useState<"all" | PostStatus>("all");
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    request<PostSummary[]>("/api/admin/blog")
      .then(setPosts)
      .catch((err: unknown) => setError(message(err)));
  }, []);

  async function act(id: number, run: () => Promise<void>) {
    setPendingId(id);
    setError(null);
    try {
      await run();
    } catch (err) {
      setError(message(err));
    } finally {
      setPendingId(null);
    }
  }

  const toggleStatus = (post: PostSummary) =>
    act(post.id, async () => {
      const saved = await request<PostSummary>(`/api/admin/blog/${post.id}`, "PATCH", {
        status: post.status === "published" ? "draft" : "published",
      });
      setPosts((prev) => prev?.map((p) => (p.id === post.id ? saved : p)) ?? prev);
    });

  const remove = (id: number) =>
    act(id, async () => {
      await request(`/api/admin/blog/${id}`, "DELETE");
      setPosts((prev) => prev?.filter((p) => p.id !== id) ?? prev);
      setConfirmId(null);
    });

  const visible = (posts ?? []).filter((p) => filter === "all" || p.status === filter);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-medium text-ink">Blog</h1>
        <Link to="/admin/blog/new" className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-[var(--pill-primary-ink)] no-underline hover:opacity-90">
          + New post
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            aria-pressed={filter === f.value}
            onClick={() => setFilter(f.value)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${
              filter === f.value ? "bg-accent text-[var(--pill-primary-ink)]" : "bg-bg-raised text-muted hover:text-ink"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mb-3 text-sm text-[var(--pulse)]">{error}</p>}

      <div className="flex flex-col gap-3">
        {visible.map((post) => (
          <div key={post.id} data-post-id={post.id} className="flex flex-col gap-3 rounded-2xl bg-bg-raised p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <p className="break-words font-medium text-ink">{post.title}</p>
              <p className="text-sm text-muted">
                {post.category ?? "no category"} · {post.views} views · {new Date(post.publishedAt ?? post.createdAt).toLocaleDateString("en-GB")}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${post.status === "published" ? "bg-[var(--pill-secondary-bg)] text-accent" : "bg-bg text-muted"}`}>
                {post.status}
              </span>
              <Link to={`/admin/blog/${post.id}`} className={buttonClass}>
                Edit
              </Link>
              {post.status === "published" && (
                <a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer" className={buttonClass}>
                  View
                </a>
              )}
              <button type="button" disabled={pendingId === post.id} onClick={() => toggleStatus(post)} className={buttonClass}>
                {post.status === "published" ? "Unpublish" : "Publish"}
              </button>
              {confirmId === post.id ? (
                <span className="flex items-center gap-2">
                  <span className="text-sm text-muted">Delete?</span>
                  <button
                    type="button"
                    disabled={pendingId === post.id}
                    onClick={() => remove(post.id)}
                    className="rounded-full bg-[var(--pulse)] px-3 py-1.5 text-sm font-medium text-[var(--pill-primary-ink)] disabled:opacity-50"
                  >
                    {pendingId === post.id ? "…" : "Confirm"}
                  </button>
                  <button type="button" onClick={() => setConfirmId(null)} className={buttonClass}>
                    Cancel
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmId(post.id)}
                  className="rounded-full border border-line-soft px-3 py-1.5 text-sm text-[var(--pulse)] hover:border-[var(--pulse)]"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}
        {posts === null && !error && <p className="text-muted">Loading…</p>}
        {posts && visible.length === 0 && <p className="text-muted">No posts here yet.</p>}
      </div>
    </div>
  );
}
