// Header'dagi "Kirish" havolasi yoki kirgan odamning avatari (hisob sahifasiga).
// API ishlamasa oddiygina "Kirish" qoladi: ommaviy sahifa bundan buzilmaydi.
import { LogIn } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useLocale } from "../../i18n/LocaleContext";
import { Avatar } from "./Avatar";
import { isAuthPath } from "./authApi";

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
// Ko'rinishi 36px (header balandligi o'smasin), bosiladigan maydoni 44px.
const TAP_AREA = "relative after:absolute after:-inset-1";

export function HeaderAccountLink({ variant }: { variant: "bar" | "drawer" }) {
  const { t, linkLocale } = useLocale();
  const { status, user, likelySignedIn } = useAuth();
  const { pathname, search } = useLocation();
  const isBar = variant === "bar";

  if (user) {
    return (
      <Link
        to={`/${linkLocale}/account`}
        aria-label={isBar ? `${t("account.title")}: ${user.name}` : undefined}
        title={isBar ? user.name : undefined}
        className={
          isBar
            ? `block rounded-full ${TAP_AREA} ${FOCUS}`
            : `flex min-h-11 items-center gap-3 rounded-lg px-2 py-2 text-sm font-medium text-ink hover:bg-bg-raised ${FOCUS}`
        }
      >
        <Avatar user={user} className="h-9 w-9 text-xs" />
        {!isBar && <span className="min-w-0 truncate">{user.name}</span>}
      </Link>
    );
  }

  // Oxirgi marta kirgan edi, javob hali kelmagan: avatar o'rni bo'sh turadi.
  if (status === "loading" && likelySignedIn) {
    return <span aria-hidden="true" className={isBar ? "block h-9 w-9" : "block h-13"} />;
  }

  // Kirgandan keyin odam o'qiyotgan sahifasiga qaytsin; bosh sahifadan esa hisobiga.
  const isHome = /^\/[a-z]{2}\/?$/.test(pathname);
  const next = isAuthPath(pathname) || isHome ? "" : `?${new URLSearchParams({ next: pathname + search })}`;

  return (
    <Link
      to={`/${linkLocale}/login${next}`}
      className={
        isBar
          ? `inline-flex h-9 items-center whitespace-nowrap rounded-full bg-accent px-4 text-sm font-medium text-[var(--pill-primary-ink)] hover:opacity-90 ${TAP_AREA} ${FOCUS}`
          : `flex min-h-11 items-center gap-3 rounded-lg px-2 py-2.5 text-sm font-medium text-accent hover:bg-bg-raised ${FOCUS}`
      }
    >
      {!isBar && <LogIn aria-hidden="true" className="h-[18px] w-[18px]" />}
      {t("auth.signin")}
    </Link>
  );
}
