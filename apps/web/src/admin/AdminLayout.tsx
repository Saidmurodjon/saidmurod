import type { ReactNode } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAdminAuth } from "./useAdminAuth";

const NAV = [
  { to: "/admin/portfolio", label: "Portfolio" },
  { to: "/admin/professions", label: "Professions" },
  { to: "/admin/messages", label: "Messages" },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const { email, loading, logout } = useAdminAuth();
  const location = useLocation();

  if (loading) return null;
  if (!email) return <Navigate to="/admin/login" replace />;

  return (
    <div className="min-h-screen bg-bg">
      <header className="border-b border-line-soft">
        <div className="mx-auto flex max-w-[1160px] items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-6">
            <span className="text-sm font-medium text-muted">Admin — {email}</span>
            <nav className="flex items-center gap-4">
              {NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`text-sm font-medium no-underline ${
                    location.pathname === item.to ? "text-accent" : "text-muted hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <button
            type="button"
            onClick={logout}
            className="rounded-full border border-line-soft px-4 py-1.5 text-sm text-ink hover:border-accent hover:text-accent"
          >
            Log out
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-[1160px] px-5 py-10 sm:px-8">{children}</main>
    </div>
  );
}
