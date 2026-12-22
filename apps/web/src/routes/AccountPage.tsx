// /:locale/account — kirgan odamning hisobi: ma'lumotlari, ulangan kirish
// usullari, chiqish va hisobni o'chirish.
import { useState, type ReactNode } from "react";
import type { AuthUser } from "@saidmurod/shared";
import { BadgeCheck, CircleAlert, LoaderCircle, LogOut, Trash2 } from "lucide-react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Avatar } from "../components/auth/Avatar";
import { DeleteAccountDialog } from "../components/auth/DeleteAccountDialog";
import { Notice } from "../components/auth/Notice";
import { toAuthErrorCode, type AuthErrorCode } from "../components/auth/authApi";
import { ProviderIcon } from "../components/auth/providerIcons";
import { dangerButton, outlineButton, warnText } from "../components/auth/styles";
import { useScrollTop } from "../components/auth/useScrollTop";
import { PageShell } from "../components/PageShell";
import { Seo } from "../components/Seo";
import { useAuth } from "../hooks/useAuth";
import { useLocale } from "../i18n/LocaleContext";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line-soft py-7">
      <h2 className="mb-3 text-lg font-medium text-ink">{title}</h2>
      {children}
    </section>
  );
}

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
      <div className="mx-auto min-h-[60vh] max-w-[720px] px-5 py-12 sm:px-8 sm:py-16">
        <h1 className="text-3xl font-medium tracking-tight text-ink sm:text-4xl">{t("account.title")}</h1>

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
            <div className="flex items-start gap-4 py-7 sm:gap-5">
              <Avatar user={user} className="h-16 w-16 text-xl" />
              <div className="min-w-0 flex-1">
                <p className="break-words text-xl font-semibold text-ink">{user.name}</p>
                <div className="mt-1">
                  <EmailStatus user={user} />
                </div>
              </div>
            </div>

            <Section title={t("account.methods.title")}>
              <ul className="flex flex-col gap-2.5">
                {user.providers.map((provider) => (
                  <li key={provider} className="flex min-h-12 items-center gap-3 rounded-2xl bg-bg-raised px-4 py-2.5 text-ink">
                    <ProviderIcon provider={provider} />
                    {t(`account.methods.${provider}`)}
                  </li>
                ))}
              </ul>
            </Section>

            <Section title={t("account.signOut")}>
              <p className="prose-justify mb-4 leading-relaxed text-muted">{t("account.signOutText")}</p>
              <button type="button" disabled={isLeaving} aria-busy={isLeaving} onClick={() => void handleLogout()} className={outlineButton}>
                <LogOut aria-hidden="true" className="h-[18px] w-[18px]" />
                {t("account.signOut")}
              </button>
              {failure && (
                <div className="mt-3">
                  <Notice tone="error">{t(`auth.errors.${failure}`)}</Notice>
                </div>
              )}
            </Section>

            <Section title={t("account.delete")}>
              <p className="prose-justify mb-4 leading-relaxed text-muted">{t("account.deleteText")}</p>
              <button type="button" aria-haspopup="dialog" onClick={() => setIsConfirming(true)} className={dangerButton}>
                <Trash2 aria-hidden="true" className="h-[18px] w-[18px]" />
                {t("account.delete")}
              </button>
            </Section>
          </>
        )}
      </div>
      {user && isConfirming && <DeleteAccountDialog onConfirm={handleDelete} onClose={() => setIsConfirming(false)} />}
    </PageShell>
  );
}
