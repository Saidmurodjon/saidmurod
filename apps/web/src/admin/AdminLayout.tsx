// Admin sahifalarining umumiy qobig'i: sessiya tekshiruvi, yon menyu va yuqori panel.
// Tuzilishi eski blog panelidan olingan (blog/ui/src/layouts/AdminLayout.jsx).
import { useEffect, useState, type ReactNode } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import {
  Briefcase,
  ExternalLink,
  FileText,
  FlaskConical,
  Layers,
  LayoutGrid,
  LogOut,
  MessageSquare,
  Moon,
  Newspaper,
  PanelLeft,
  PenLine,
  SpellCheck,
  Sun,
  Users,
} from "lucide-react";
import { preferredLocale } from "../i18n/LocaleContext";
import { useTheme } from "../theme/ThemeContext";
import { TopActionsSlot } from "./ui/AdminTopActions";
import { useAdminAuth } from "./useAdminAuth";
import "./ui/admin.css";

const NAV = [
  {
    group: "Umumiy",
    items: [
      { to: "/admin/dashboard", label: "Umumiy ko'rinish", icon: LayoutGrid },
      { to: "/admin/messages", label: "Xabarlar", icon: MessageSquare },
      { to: "/admin/mistakes", label: "Xatolar", icon: SpellCheck },
      { to: "/admin/users", label: "Foydalanuvchilar", icon: Users },
    ],
  },
  {
    group: "Blog",
    items: [
      { to: "/admin/blog", label: "Maqolalar", icon: Newspaper },
      { to: "/admin/blog/new", label: "Yangi maqola", icon: PenLine },
    ],
  },
  {
    group: "Sayt",
    items: [
      { to: "/admin/portfolio", label: "Portfolio", icon: Briefcase },
      { to: "/admin/professions", label: "Yo'nalishlar", icon: Layers },
      { to: "/admin/research", label: "Ilmiy ishlar", icon: FlaskConical },
      { to: "/admin/cv", label: "CV", icon: FileText },
    ],
  },
];

// `wide` muharrir uchun: matn va yon ustun yonma-yon sig'ishi kerak.
export function AdminLayout({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  const { email, loading, logout } = useAdminAuth();
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [slot, setSlot] = useState<HTMLElement | null>(null);

  const items = NAV.flatMap((section) => section.items);
  // Bitta maqola sahifasi (/admin/blog/12) menyuda "Maqolalar"ga tegishli.
  const active = items.find((item) => item.to === pathname) ?? items.find((item) => pathname.startsWith(`${item.to}/`));
  const title = active?.to === pathname ? active.label : "Maqolani tahrirlash";

  useEffect(() => {
    setOpen(false);
    document.title = `${title} | Boshqaruv`;
  }, [pathname, title]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (loading) return null;
  if (!email) return <Navigate to={`/${preferredLocale()}/login?${new URLSearchParams({ next: pathname })}`} replace />;

  const themeLabel = theme === "dark" ? "Kunduzgi rejim" : "Tungi rejim";

  return (
    <div className="adm">
      <aside className={`adm-sb ${open ? "open" : ""}`}>
        <Link to="/admin/dashboard" className="adm-brand">
          <span className="adm-logo" aria-hidden="true">S</span>
          Saidmurod Hamdam
        </Link>
        {NAV.map((section) => (
          <nav key={section.group} aria-label={section.group}>
            <p className="adm-nav-label">{section.group}</p>
            {section.items.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} className="adm-nav-item" aria-current={active?.to === to ? "page" : undefined}>
                <Icon aria-hidden="true" />
                {label}
              </Link>
            ))}
          </nav>
        ))}
        <a className="adm-nav-item mt-2" href="/" target="_blank" rel="noreferrer">
          <ExternalLink aria-hidden="true" />
          Saytni ochish
        </a>
        <div className="adm-sb-foot">
          <span title={email}>{email}</span>
          <button type="button" className="adm-btn ghost icon" onClick={logout} aria-label="Chiqish" title="Chiqish">
            <LogOut aria-hidden="true" />
          </button>
        </div>
      </aside>
      {open && <div className="adm-sb-scrim" onClick={() => setOpen(false)} aria-hidden="true" />}

      <div className="adm-main">
        <header className="adm-top">
          <button type="button" className="adm-btn ghost icon adm-burger" onClick={() => setOpen(true)} aria-label="Menyuni ochish" aria-expanded={open}>
            <PanelLeft aria-hidden="true" />
          </button>
          <h1>{title}</h1>
          <div className="adm-top-actions">
            <div ref={setSlot} className="contents" />
            <button type="button" className="adm-btn ghost icon" onClick={toggleTheme} aria-label={themeLabel} title={themeLabel}>
              {theme === "dark" ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
            </button>
          </div>
        </header>
        <main className={`adm-content ${wide ? "wide" : ""}`}>
          <TopActionsSlot.Provider value={slot}>{children}</TopActionsSlot.Provider>
        </main>
      </div>
    </div>
  );
}
