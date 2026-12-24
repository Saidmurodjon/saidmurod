// Umumiy ko'rinish: blog, xabarlar, portfolio va foydalanuvchilar bir joyda.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Plus } from "lucide-react";
import type { AdminUserRecord, ContactMessageRecord, MistakeReportRecord, PortfolioItem } from "@saidmurod/shared";
import { request, type PostSummary } from "./blog/api";
import { formatDay } from "./ui/format";

interface DashboardData {
  posts: PostSummary[] | null;
  messages: ContactMessageRecord[] | null;
  portfolio: PortfolioItem[] | null;
  users: AdminUserRecord[] | null;
  mistakes: MistakeReportRecord[] | null;
}

// Bitta bo'lim yuklanmasa, qolganlari baribir ko'rinsin.
const load = <T,>(path: string) => request<T>(path).catch(() => null);

export function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      load<PostSummary[]>("/api/admin/blog"),
      load<ContactMessageRecord[]>("/api/admin/contact"),
      load<PortfolioItem[]>("/api/admin/portfolio"),
      load<AdminUserRecord[]>("/api/admin/users"),
      load<MistakeReportRecord[]>("/api/admin/mistakes"),
    ]).then(([posts, messages, portfolio, users, mistakes]) => {
      if (!cancelled) setData({ posts, messages, portfolio, users, mistakes });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const posts = data?.posts;
  const published = posts?.filter((p) => p.status === "published").length ?? 0;
  const views = posts?.reduce((sum, p) => sum + p.views, 0);
  const waiting = data?.messages?.filter((m) => !m.repliedAt).length ?? 0;
  const live = data?.portfolio?.filter((p) => p.status === "published").length ?? 0;
  const topPosts = [...(posts ?? [])].sort((a, b) => b.views - a.views).slice(0, 6);
  const recentMessages = data?.messages?.slice(0, 6) ?? [];

  const kpis = [
    { to: "/admin/blog", label: "Maqolalar", value: posts?.length, hint: `${published} chop etilgan, ${(posts?.length ?? 0) - published} qoralama` },
    { to: "/admin/blog", label: "Ko'rishlar", value: views, hint: "Barcha maqolalar bo'yicha" },
    { to: "/admin/messages", label: "Xabarlar", value: data?.messages?.length, hint: waiting ? `${waiting} ta javob kutmoqda` : "Hammasiga javob berilgan" },
    { to: "/admin/users", label: "Foydalanuvchilar", value: data?.users?.length, hint: "Saytda ro'yxatdan o'tgan" },
  ];

  return (
    <>
      <div className="adm-kpis">
        {kpis.map((kpi) => (
          <Link key={kpi.label} to={kpi.to} className="adm-card adm-kpi">
            <p className="label">{kpi.label}</p>
            <p className="value">{kpi.value ?? "–"}</p>
            <p className="adm-help">{!data ? "Yuklanmoqda…" : kpi.value === undefined ? "Yuklab bo'lmadi" : kpi.hint}</p>
          </Link>
        ))}
      </div>

      <div className="adm-grid-2">
        <section className="adm-card">
          <div className="adm-card-head">
            <h2>Ko'p o'qilgan maqolalar</h2>
            <Link to="/admin/blog/new" className="adm-btn sm">
              <Plus aria-hidden="true" /> Yangi
            </Link>
          </div>
          <ul className="adm-list">
            {topPosts.map((post) => (
              <li key={post.id}>
                <span className={`adm-badge ${post.status === "published" ? "ok" : "warn"}`}>
                  {post.status === "published" ? "Chop etilgan" : "Qoralama"}
                </span>
                <Link className="grow" to={`/admin/blog/${post.id}`}>
                  {post.title}
                </Link>
                <span className="adm-help inline-flex items-center gap-1 tabular-nums" title="Ko'rishlar">
                  <Eye aria-hidden="true" className="h-3.5 w-3.5" /> {post.views}
                </span>
              </li>
            ))}
            {topPosts.length === 0 && <li className="text-muted">{!data ? "Yuklanmoqda…" : posts ? "Hali maqola yo'q." : "Yuklab bo'lmadi."}</li>}
          </ul>
        </section>

        <div className="flex min-w-0 flex-col gap-3">
          <section className="adm-card">
            <div className="adm-card-head">
              <h2>So'nggi xabarlar</h2>
              <Link to="/admin/messages">Hammasi</Link>
            </div>
            <ul className="adm-list">
              {recentMessages.map((m) => (
                <li key={m.id}>
                  <span className="grow">
                    {m.name}
                    <span className="text-muted"> · {m.subject || m.message}</span>
                  </span>
                  {!m.repliedAt && <span className="adm-badge warn">Javob kutmoqda</span>}
                  <span className="adm-help tabular-nums">{formatDay(m.createdAt)}</span>
                </li>
              ))}
              {recentMessages.length === 0 && <li className="text-muted">{!data ? "Yuklanmoqda…" : data.messages ? "Xabar yo'q." : "Yuklab bo'lmadi."}</li>}
            </ul>
          </section>
          <section className="adm-card">
            <div className="adm-card-head">
              <h2>Saytdagi xatolar</h2>
              <Link to="/admin/mistakes">Ochish</Link>
            </div>
            <ul className="adm-list">
              <li>
                <span className="grow">Hali tuzatilmagan</span>
                <span className="tabular-nums">{data?.mistakes?.filter((m) => !m.resolvedAt).length ?? "–"}</span>
              </li>
            </ul>
          </section>
          <section className="adm-card">
            <div className="adm-card-head">
              <h2>Portfolio</h2>
              <Link to="/admin/portfolio">Ochish</Link>
            </div>
            <ul className="adm-list">
              <li>
                <span className="grow">Saytda ko'rinadigan loyihalar</span>
                <span className="tabular-nums">{data?.portfolio ? `${live} / ${data.portfolio.length}` : "–"}</span>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
