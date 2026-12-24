// /:locale/login — Google, GitHub, Telegram yoki email va parol bilan kirish,
// ro'yxatdan o'tish va parolni tiklash so'rovi (bitta kartada). Admin panel ham shu
// sahifadan ochiladi (?next=/admin/...): unda faqat panelni ocha oladigan usullar chiqadi.
import { useState } from "react";
import type { AuthUser } from "@saidmurod/shared";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { adminLogin } from "../admin/useAdminAuth";
import { AuthLayout } from "../components/auth/AuthLayout";
import { AuthTabs, type AuthTab } from "../components/auth/AuthTabs";
import { ForgotForm } from "../components/auth/ForgotForm";
import { Notice } from "../components/auth/Notice";
import { PrivacyText } from "../components/auth/PrivacyText";
import { ProviderButtons } from "../components/auth/ProviderButtons";
import { RegisterForm } from "../components/auth/RegisterForm";
import { SignInForm } from "../components/auth/SignInForm";
import { safeNextPath } from "../components/auth/authApi";
import { textButton } from "../components/auth/styles";
import { useScrollTop } from "../components/auth/useScrollTop";
import { Seo } from "../components/Seo";
import { useAuth } from "../hooks/useAuth";
import { useAuthProviders } from "../hooks/useAuthProviders";
import { useLocale } from "../i18n/LocaleContext";

interface PageNotice {
  tone: "error" | "success";
  key: string;
}

// API qaytargan ?status= / ?error= qiymatlari. Ro'yxatda yo'q qiymat matnga
// chiqmaydi, havola orqali begona matn ko'rsatib bo'lmasin.
const REDIRECT_ERRORS = ["state", "google", "github", "blocked", "verify", "not_configured", "not_admin"];

function readNotice(params: URLSearchParams, wasDeleted: boolean): PageNotice | null {
  if (wasDeleted) return { tone: "success", key: "account.deleted" };
  if (params.get("status") === "verified") return { tone: "success", key: "auth.verified" };
  const error = params.get("error");
  if (!error) return null;
  return { tone: "error", key: REDIRECT_ERRORS.includes(error) ? `auth.redirectErrors.${error}` : "auth.errors.server" };
}

export function LoginPage() {
  const { t, locale } = useLocale();
  const { status, user, likelySignedIn, acceptUser, login } = useAuth();
  const { providers: allProviders, settled } = useAuthProviders();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const location = useLocation();
  const [view, setView] = useState<AuthTab | "forgot">("signin");
  const [email, setEmail] = useState("");
  // Bir marta o'qiladi: til almashtirilganda manzildagi so'rov qismi tushib qoladi.
  const [requestedNext] = useState(() => safeNextPath(params.get("next")));
  const [notice, setNotice] = useState(() =>
    readNotice(params, (location.state as { deleted?: boolean } | null)?.deleted === true),
  );
  useScrollTop();

  const next = requestedNext ?? `/${locale}/account`;
  const isAdminLogin = /^\/admin(\/|$)/.test(next);
  // Serverda admin huquqini faqat Google hisobi yoki admin paroli beradi.
  const providers = isAdminLogin ? { ...allProviders, github: false, telegram: null } : allProviders;

  // Oddiy hisob panelni ochmaydi: uni panelga yuborsak, panel yana shu yerga qaytarib aylanib qolardi.
  if (user && !isAdminLogin) {
    // Xatdagi havola kirgan odamni ham shu yerga keltiradi: natijasi hisob sahifasida ko'rinsin.
    if (notice) return <Navigate to={`/${locale}/account`} replace state={{ notice }} />;
    return <Navigate to={next} replace />;
  }

  const hasProvider = providers.google || providers.github || providers.telegram !== null;
  // Oldin kirgan odamga /me javobigacha forma ko'rsatilmaydi: u baribir yo'naltiriladi.
  const ready = settled && (isAdminLogin || !(status === "loading" && likelySignedIn));

  async function signInAsAdmin(input: { email: string; password: string }) {
    await adminLogin(input);
    navigate(next, { replace: true });
  }

  function changeView(nextView: AuthTab | "forgot") {
    setNotice(null);
    setView(nextView);
  }

  // Eski xabar tozalanadi: aks holda pastdagi yo'naltirish odamni `next` o'rniga hisobiga olib borardi.
  function finishTelegram(signedIn: AuthUser) {
    setNotice(null);
    acceptUser(signedIn);
  }

  return (
    <AuthLayout ready={ready}>
      <Seo title={t("seo.login.title")} description={t("seo.login.description")} path="/login" noindex />
      {view === "forgot" ? (
        <ForgotForm email={email} onEmailChange={setEmail} onBack={() => changeView("signin")} />
      ) : (
        <div className="auth-rise">
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{t("auth.title")}</h1>
          <p className="mb-4 mt-1.5 text-sm leading-relaxed text-muted sm:mb-5 sm:mt-2 sm:text-base">{t(isAdminLogin ? "auth.leadAdmin" : hasProvider ? "auth.lead" : "auth.leadEmail")}</p>
          {notice && (
            <div className="mb-4">
              <Notice tone={notice.tone}>{t(notice.key)}</Notice>
            </div>
          )}
          {hasProvider && (
            <div>
              <ProviderButtons providers={providers} next={next} onSignedIn={finishTelegram} />
              <p className="my-3 flex items-center sm:my-4 gap-3 text-sm text-muted before:h-px before:flex-1 before:bg-line-soft after:h-px after:flex-1 after:bg-line-soft">
                {t("auth.or")}
              </p>
            </div>
          )}
          {isAdminLogin ? (
            <SignInForm email={email} onEmailChange={setEmail} onSubmit={() => setNotice(null)} login={signInAsAdmin} />
          ) : (
            <>
              <AuthTabs value={view} onChange={changeView} />
              <div id="auth-tabpanel" role="tabpanel" aria-labelledby={`auth-tab-${view}`}>
                {view === "signin" ? (
                  <>
                    <SignInForm email={email} onEmailChange={setEmail} onSubmit={() => setNotice(null)} login={login} />
                    <button type="button" onClick={() => changeView("forgot")} className={`${textButton} mt-2`}>
                      {t("auth.forgotLink")}
                    </button>
                  </>
                ) : (
                  <RegisterForm email={email} onEmailChange={setEmail} onSubmit={() => setNotice(null)} />
                )}
              </div>
            </>
          )}
          <p className="mt-2 text-xs leading-relaxed text-muted sm:mt-4 sm:text-sm">
            <PrivacyText textKey="auth.privacyNote" />
          </p>
        </div>
      )}
    </AuthLayout>
  );
}
