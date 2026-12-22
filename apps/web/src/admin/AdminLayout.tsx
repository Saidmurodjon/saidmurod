// Admin sahifalarining umumiy qobig'i: sessiya tekshiruvi, yon menyu va yuqori panel.
import { useState, type ReactNode } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { FileText, Newspaper } from "lucide-react";
import { useAdminAuth } from "./useAdminAuth";

const SIDEBAR_STORAGE_KEY = "saidmurod:admin-sidebar-collapsed";

const iconProps = {
  viewBox: "0 0 24 24",
  strokeWidth: 1.7,
  fill: "none",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: "h-[18px] w-[18px] shrink-0 stroke-current",
};

const NAV = [
  {
    to: "/admin/dashboard",
    label: "Dashboard",
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="3" width="7" height="9" rx="1.5" />
        <rect x="14" y="3" width="7" height="5" rx="1.5" />
        <rect x="14" y="12" width="7" height="9" rx="1.5" />
        <rect x="3" y="16" width="7" height="5" rx="1.5" />
      </svg>
    ),
  },
  {
    to: "/admin/portfolio",
    label: "Portfolio",
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      </svg>
    ),
  },
  {
    to: "/admin/professions",
    label: "Professions",
    icon: (
      <svg {...iconProps}>
        <path d="M12 2l9 5-9 5-9-5 9-5z" />
        <path d="M3 12l9 5 9-5" />
        <path d="M3 17l9 5 9-5" />
      </svg>
    ),
  },
  {
    to: "/admin/research",
    label: "Research",
    icon: (
      <svg {...iconProps}>
        <path d="M4 19.5A2.5 2.5 0 016.5 17H20M4 19.5V6.5A2.5 2.5 0 016.5 4H20v15" />
      </svg>
    ),
  },
  {
    to: "/admin/blog",
    label: "Blog",
    icon: <Newspaper {...iconProps} />,
  },
  {
    to: "/admin/cv",
    label: "CV",
    icon: <FileText {...iconProps} />,
  },
  {
    to: "/admin/messages",
    label: "Messages",
    icon: (
      <svg {...iconProps}>
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </svg>
    ),
  },
];

function readCollapsed() {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1";
}

export function AdminLayout({ children }: { children: ReactNode }) {
  const { email, loading, logout } = useAdminAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(readCollapsed);

  if (loading) return null;
  if (!email) return <Navigate to="/admin/login" replace />;

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? "1" : "0");
      return next;
    });
  }

  return (
    <div className="flex min-h-screen bg-bg">
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col self-start border-r border-line-soft py-5 transition-[width] duration-200 sm:flex ${
          collapsed ? "w-[68px] px-2.5" : "w-56 px-4"
        }`}
      >
        <Link
          to="/admin/dashboard"
          className={`mb-6 truncate text-sm font-semibold text-ink no-underline ${collapsed ? "px-1 text-center" : "px-2"}`}
        >
          {collapsed ? "S" : "Saidmurod"}
        </Link>
        <nav className="flex flex-1 flex-col gap-1">
          {NAV.map((item) => {
            const active = location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
            return (
              <Link
                key={item.to}
                to={item.to}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-medium no-underline transition-colors ${
                  active ? "bg-[var(--pill-secondary-bg)] text-accent" : "text-muted hover:bg-bg-raised hover:text-ink"
                } ${collapsed ? "justify-center" : ""}`}
              >
                {item.icon}
                {!collapsed && item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-2 border-b border-line-soft px-4 py-4 sm:gap-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden items-center justify-center rounded-lg p-1.5 text-muted hover:bg-bg-raised hover:text-ink sm:flex"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`h-4 w-4 stroke-current transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`}
              >
                <path d="M15 6l-6 6 6 6" />
              </svg>
            </button>
            <nav className="flex items-center gap-1 sm:hidden">
              {NAV.map((item) => {
                const active = location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-label={item.label}
                    className={`flex items-center justify-center rounded-lg p-1.5 no-underline ${active ? "text-accent" : "text-muted"}`}
                  >
                    {item.icon}
                  </Link>
                );
              })}
            </nav>
            <span className="hidden text-sm font-medium text-muted sm:inline">Admin — {email}</span>
          </div>
          <button
            type="button"
            onClick={logout}
            className="shrink-0 whitespace-nowrap rounded-full border border-line-soft px-4 py-1.5 text-sm text-ink hover:border-accent hover:text-accent"
          >
            Log out
          </button>
        </header>
        <main className="flex-1 px-5 py-10 sm:px-8">
          <div className="mx-auto max-w-[1160px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
