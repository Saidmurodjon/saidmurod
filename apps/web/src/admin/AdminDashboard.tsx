// Yagona boshqaruv sahifasi: portfolio, yo'nalishlar, xabarlar va blog bir joyda.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { ContactMessageRecord, PortfolioItem, ProfessionRecord } from "@saidmurod/shared";
import { API_BASE_URL } from "../config";
import { request, type PostSummary } from "./blog/api";

function MetricCard({ label, value, sub }: { label: string; value: number | string; sub?: string }) {
  return (
    <div className="rounded-2xl bg-bg-raised p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-ink">{value}</p>
      {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
    </div>
  );
}

// Blog bloki eski blog dashboardi o'rnini bosadi: ko'rishlar, qoralamalar va
// eng ko'p o'qilgan yozuvlar. Saralash shu yerda, chunki ro'yxat kichik va
// API uni baribir to'liq beradi.
export function AdminDashboard() {
  const [portfolio, setPortfolio] = useState<PortfolioItem[] | null>(null);
  const [professions, setProfessions] = useState<ProfessionRecord[] | null>(null);
  const [messages, setMessages] = useState<ContactMessageRecord[] | null>(null);
  const [posts, setPosts] = useState<PostSummary[] | null>(null);
  const [postsFailed, setPostsFailed] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/admin/portfolio`, { credentials: "include" })
      .then((res) => res.json())
      .then((body: { data: PortfolioItem[] }) => setPortfolio(body.data));
    fetch(`${API_BASE_URL}/api/admin/professions`, { credentials: "include" })
      .then((res) => res.json())
      .then((body: { data: ProfessionRecord[] }) => setProfessions(body.data));
    fetch(`${API_BASE_URL}/api/admin/contact`, { credentials: "include" })
      .then((res) => res.json())
      .then((body: { data: ContactMessageRecord[] }) => setMessages(body.data));
    request<PostSummary[]>("/api/admin/blog")
      .then(setPosts)
      .catch(() => setPostsFailed(true));
  }, []);

  const publishedPortfolio = portfolio?.filter((p) => p.status === "published").length ?? 0;
  const publishedProfessions = professions?.filter((p) => p.status === "published").length ?? 0;
  const pendingMessages = messages?.filter((m) => !m.repliedAt).length ?? 0;

  const publishedPosts = posts?.filter((p) => p.status === "published").length ?? 0;
  const draftPosts = (posts?.length ?? 0) - publishedPosts;
  const totalViews = posts?.reduce((sum, p) => sum + p.views, 0) ?? 0;
  const topPosts = [...(posts ?? [])].sort((a, b) => b.views - a.views).slice(0, 5);

  const categoryCounts =
    portfolio?.reduce<Record<string, number>>((acc, item) => {
      for (const category of item.categories) {
        acc[category] = (acc[category] ?? 0) + 1;
      }
      return acc;
    }, {}) ?? {};
  const maxCategoryCount = Math.max(1, ...Object.values(categoryCounts));
  const recentMessages = messages?.slice(0, 5) ?? [];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-medium text-ink">Dashboard</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Portfolio"
          value={portfolio?.length ?? "—"}
          sub={portfolio ? `${publishedPortfolio} published` : undefined}
        />
        <MetricCard
          label="Professions"
          value={professions?.length ?? "—"}
          sub={professions ? `${publishedProfessions} published` : undefined}
        />
        <MetricCard
          label="Messages"
          value={messages?.length ?? "—"}
          sub={messages ? `${pendingMessages} pending reply` : undefined}
        />
        <MetricCard
          label="Blog views"
          value={posts ? totalViews : "—"}
          sub={posts ? `${publishedPosts} published, ${draftPosts} drafts` : undefined}
        />
      </div>

      <div className="mt-6 rounded-2xl bg-bg-raised p-5">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold text-ink">Most read posts</h2>
          <div className="flex shrink-0 gap-4 text-sm font-medium">
            <Link to="/admin/blog/new" className="text-accent no-underline">
              + New post
            </Link>
            <Link to="/admin/blog" className="text-accent no-underline">
              View all →
            </Link>
          </div>
        </div>
        {topPosts.length > 0 ? (
          <div className="flex flex-col divide-y divide-line-soft">
            {topPosts.map((post) => (
              <Link
                key={post.id}
                to={`/admin/blog/${post.id}`}
                className="flex items-center justify-between gap-4 py-3 no-underline"
              >
                <span className="min-w-0 truncate text-sm font-medium text-ink">{post.title}</span>
                <span className="flex shrink-0 items-center gap-3 text-xs text-muted">
                  {post.status === "draft" && <span className="rounded-full bg-bg px-2.5 py-1 font-medium">Draft</span>}
                  <span className="font-mono tabular-nums">{post.views} views</span>
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">
            {postsFailed ? "Could not load posts." : posts === null ? "Loading…" : "No posts yet."}
          </p>
        )}
      </div>

      <div className="mt-6 rounded-2xl bg-bg-raised p-5">
        <h2 className="mb-4 text-sm font-semibold text-ink">Portfolio by category</h2>
        {portfolio && portfolio.length > 0 ? (
          <div className="flex flex-col gap-2.5">
            {Object.entries(categoryCounts).map(([category, count]) => (
              <div key={category} className="flex items-center gap-3">
                <span className="w-32 shrink-0 truncate text-sm text-muted">{category}</span>
                <div className="h-2 flex-1 rounded-full bg-bg">
                  <div className="h-2 rounded-full bg-accent" style={{ width: `${(count / maxCategoryCount) * 100}%` }} />
                </div>
                <span className="w-6 shrink-0 text-right font-mono text-sm tabular-nums text-ink">{count}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">{portfolio === null ? "Loading…" : "No projects yet."}</p>
        )}
      </div>

      <div className="mt-6 rounded-2xl bg-bg-raised p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">Recent messages</h2>
          <Link to="/admin/messages" className="text-sm font-medium text-accent no-underline">
            View all →
          </Link>
        </div>
        {recentMessages.length > 0 ? (
          <div className="flex flex-col divide-y divide-line-soft">
            {recentMessages.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{m.name}</p>
                  <p className="truncate text-xs text-muted">{m.subject || m.message}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-xs text-muted">{new Date(m.createdAt).toLocaleDateString()}</span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      m.repliedAt ? "bg-[var(--pill-secondary-bg)] text-accent" : "bg-bg text-muted"
                    }`}
                  >
                    {m.repliedAt ? "Replied" : "Pending"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">{messages === null ? "Loading…" : "No messages yet."}</p>
        )}
      </div>
    </div>
  );
}
