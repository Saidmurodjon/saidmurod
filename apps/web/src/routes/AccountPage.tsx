// /:locale/account — kirgan odamning hisobi: ma'lumotlari, ulangan kirish
// usullari, chiqish va hisobni o'chirish.
import { useState } from "react";
import type { AuthUser } from "@saidmurod/shared";
import { BadgeCheck, CircleAlert, LayoutDashboard, LoaderCircle, LogOut, Trash2 } from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAdminAuth } from "../admin/useAdminAuth";
import { Avatar } from "../components/auth/Avatar";
import { DeleteAccountDialog } from "../components/auth/DeleteAccountDialog";
import { Notice } from "../components/auth/Notice";
import { toAuthErrorCode, type AuthErrorCode } from "../components/auth/authApi";
import { ProviderIcon } from "../components/auth/providerIcons";
import { outlineButton, primaryButton, warnText } from "../components/auth/styles";
import { useScrollTop } from "../components/auth/useScrollTop";
import { PageShell } from "../components/PageShell";
import { Seo } from "../components/Seo";
import { useAuth } from "../hooks/useAuth";
import { useLocale } from "../i18n/LocaleContext";

function EmailStatus({ user }: { user: AuthUser }) {
  const { t } = useLocale();
  if (!user.email) return <p className="text-muted">{t("account.noEmail")}</p>;
  const Icon = user.emailVerified ? BadgeCheck : CircleAlert;
  return (
    <>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="min-w-0 break-all text-ink">{user.email}</span>
        <span className={`inline-flex items-center gap-1.5 text-sm font-medium ${user.emailVerified ? "text-accent" : warnText}`}>
          <Icon aria-hidden="true" className="h-4 w-4" />
          {t(user.emailVerified ? "account.verified" : "account.unverified")}
        </span>
      </p>
      {!user.emailVerified && <p className="prose-justify mt-1.5 text-sm leading-relaxed text-muted">{t("account.unverifiedHint")}</p>}
    </>
  );
}

export function AccountPage() {
  const { t, locale } = useLocale();
  const { status, user, refresh, logout, deleteAccount } = useAuth();
  // Google orqali kirgan egasi shu yerdan panelga o'tadi; huquqni baribir server tekshiradi.
  const admin = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const notice = (location.state as { notice?: { tone: "error" | "success"; key: string } } | null)?.notice;
  const [isConfirming, setIsConfirming] = useState(false);
  // Chiqish paytida user null bo'ladi: bu "kirmagan" deb login'ga yo'naltirmasin.
  const [isLeaving, setIsLeaving] = useState(false);
  const [failure, setFailure] = useState<AuthErrorCode | null>(null);
  useScrollTop();

  async function handleLogout() {
    setFailure(null);
    setIsLeaving(true);
    try {
      // Admin seansi alohida cookie'da: "chiqdim" degan odamning paneli ochiq qolmasin.
      if (admin.email) await admin.logout();
      await logout();
      navigate(`/${locale}`, { replace: true });
    } catch (error) {
      setFailure(toAuthErrorCode(error));
      setIsLeaving(false);
    }
  }

  async function handleDelete() {
    setIsLeaving(true);
    try {
      if (admin.email) await admin.logout();
      await deleteAccount();
      navigate(`/${locale}/login`, { replace: true, state: { deleted: true } });
    } catch (error) {
      setIsLeaving(false);
      throw error;
    }
  }

  if (!user && status === "ready" && !isLeaving) return <Navigate to={`/${locale}/login`} replace />;

  return (
    <PageShell>
      <Seo title={t("seo.account.title")} description={t("seo.account.description")} path="/account" noindex />
      <div className="mx-auto min-h-[60vh] max-w-[600px] px-5 py-8 sm:py-12">
        <h1 className="text-2xl font-medium tracking-tight text-ink sm:text-3xl">{t("account.title")}</h1>

        {!user && status === "loading" && (
          <p role="status" className="mt-8 flex items-center gap-2.5 text-muted">
            <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin motion-reduce:animate-none" />
            {t("account.loading")}
          </p>
        )}

        {!user && status === "failed" && (
          <div className="mt-8 flex flex-col items-start gap-4">
            <Notice tone="error">{t("auth.errors.network")}</Notice>
            <button type="button" onClick={() => void refresh()} className={outlineButton}>
              {t("account.retry")}
            </button>
          </div>
        )}

        {user && (
          <>
            {notice && (
              <div className="mt-6">
                <Notice tone={notice.tone}>{t(notice.key)}</Notice>
              </div>
            )}
            <div className="mt-5 rounded-2xl border border-line-soft">
              <div className="flex flex-wrap items-center gap-4 p-4 sm:p-5">
                <Avatar user={user} className="h-14 w-14 text-lg" />
                <div className="min-w-0 flex-1 basis-52">
                  <p className="break-words font-semibold text-ink">{user.name}</p>
                  <div className="text-sm">
                    <EmailStatus user={user} />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-line-soft px-4 py-3 text-sm sm:px-5">
                <h2 className="mr-1 text-muted">{t("account.methods.title")}</h2>
                {user.providers.map((provider) => (
                  <span key={provider} className="inline-flex items-center gap-2 rounded-full bg-bg-raised px-3 py-1.5 font-medium text-ink">
                    <ProviderIcon provider={provider} />
                    {t(`account.methods.${provider}`)}
                  </span>
                ))}
              </div>

              <div className="flex flex-col gap-2.5 border-t border-line-soft p-4 sm:flex-row sm:px-5">
                {admin.email && (
                  <Link to="/admin/dashboard" className={`${primaryButton} text-sm no-underline`}>
                    <LayoutDashboard aria-hidden="true" className="h-[18px] w-[18px]" />
                    {t("account.admin")}
                  </Link>
                )}
                <button type="button" disabled={isLeaving} aria-busy={isLeaving} onClick={() => void handleLogout()} className={`${outlineButton} text-sm`}>
                  <LogOut aria-hidden="true" className="h-[18px] w-[18px]" />
                  {t("account.signOut")}
                </button>
              </div>
            </div>

            {failure && (
              <div className="mt-3">
                <Notice tone="error">{t(`auth.errors.${failure}`)}</Notice>
              </div>
            )}

            {/* Kam ishlatiladi va qaytarib bo'lmaydi: asosiy tugmalar bilan bir qatorda turmasin.
                Nima o'chishi tasdiq oynasida aytiladi. */}
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => setIsConfirming(true)}
              className={`mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-1 text-sm hover:underline focus-visible:outline-2 focus-visible:outline-accent ${warnText}`}
            >
              <Trash2 aria-hidden="true" className="h-4 w-4" />
              {t("account.delete")}
            </button>
          </>
        )}
      </div>
      {user && isConfirming && <DeleteAccountDialog onConfirm={handleDelete} onClose={() => setIsConfirming(false)} />}
    </PageShell>
  );
}
