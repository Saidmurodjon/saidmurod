import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useParams } from "react-router-dom";
import { PORTFOLIO_URL } from "./config";
import { ThemeProvider } from "./theme/ThemeContext";
import { LocaleProvider, preferredLocale } from "./i18n/LocaleContext";
import { LocaleLayout } from "./i18n/LocaleLayout";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { AuthProvider } from "./hooks/useAuth";
import { Home } from "./routes/Home";
import { About } from "./routes/About";
import { ProfessionPage } from "./routes/ProfessionPage";
import { ResearchPage } from "./routes/ResearchPage";
import { ContactPage } from "./routes/ContactPage";
import { CvPage } from "./routes/CvPage";
import { LoginPage } from "./routes/LoginPage";
import { ResetPage } from "./routes/ResetPage";
import { AccountPage } from "./routes/AccountPage";
import { PrivacyPage } from "./routes/PrivacyPage";
import { NotFound } from "./routes/NotFound";
import { BlogPage } from "./routes/BlogPage";
import { BlogPostPage } from "./routes/BlogPostPage";
import { BlogLayout } from "./components/blog/BlogLayout";
import { AdminLayout } from "./admin/AdminLayout";
import { AdminDashboard } from "./admin/AdminDashboard";
import { AdminPortfolio } from "./admin/AdminPortfolio";
import { AdminProfessions } from "./admin/AdminProfessions";
import { AdminResearch } from "./admin/AdminResearch";
import { AdminUsers } from "./admin/AdminUsers";
import { AdminMessages } from "./admin/AdminMessages";
import { AdminMistakes } from "./admin/AdminMistakes";
import { AdminCv } from "./admin/AdminCv";
import { AdminBlog } from "./admin/AdminBlog";
import { AdminBlogEditor } from "./admin/AdminBlogEditor";

function ProfessionPageRoute() {
  const { slug } = useParams<{ slug: string }>();
  return <ProfessionPage slug={slug ?? ""} />;
}

// Tilsiz manzil: avval tanlangan til, keyin brauzer tili. Eski deploy /uz va /ru ni "/" ga
// doimiy (308) yo'naltirgan, uni keshlab qolgan brauzerlar ham shu yerga keladi.
function RootRedirect() {
  return <Navigate to={`/${preferredLocale()}`} replace />;
}

// <Navigate> faqat sayt ichida ishlaydi, boshqa domenga brauzerning o'zi o'tkaziladi.
// replace: "orqaga" tugmasi foydalanuvchini yana shu yo'naltirishga qaytarmasin.
function PortfolioRedirect() {
  useEffect(() => window.location.replace(PORTFOLIO_URL), []);
  return null;
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <LocaleProvider>
          <ErrorBoundary>
            <AuthProvider>
              <Routes>
                <Route path="/" element={<RootRedirect />} />

                <Route path="/:locale" element={<LocaleLayout />}>
                  <Route index element={<Home />} />
                  <Route path="about" element={<About />} />
                  <Route path="professions/:slug" element={<ProfessionPageRoute />} />
                  {/* Loyihalar ALTIV saytida: eski /portfolio havolalari (CV, LinkedIn,
                      Google) 404 ga emas, o'sha ro'yxatga olib borsin. */}
                  <Route path="portfolio" element={<PortfolioRedirect />} />
                  <Route path="research" element={<ResearchPage />} />
                  <Route path="cv" element={<CvPage />} />
                  <Route path="contact" element={<ContactPage />} />
                  <Route path="login" element={<LoginPage />} />
                  <Route path="reset" element={<ResetPage />} />
                  <Route path="account" element={<AccountPage />} />
                  <Route path="privacy" element={<PrivacyPage />} />
                  <Route path="*" element={<NotFound />} />
                </Route>

                {/* Blog tilsiz manzilda: postlar faqat o'zbekcha, shuning uchun
                    bitta postning uchta tildagi nusxasi (dublikat URL) bo'lmasin. */}
                <Route element={<BlogLayout />}>
                  <Route path="/blog" element={<BlogPage />} />
                  <Route path="/blog/:slug" element={<BlogPostPage />} />
                </Route>

                {/* Catches paths that never match "/:locale" at all (e.g. stale
                    links from the old blog that used to live on this domain,
                    like "/2024/05/post-slug") — without this they render blank. */}
                <Route path="*" element={<NotFound />} />

                {/* Eski xatcho'plar uchun: kirmagan odamni AdminLayout umumiy kirish sahifasiga yuboradi. */}
                <Route path="/admin/login" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                <Route
                  path="/admin/dashboard"
                  element={
                    <AdminLayout>
                      <AdminDashboard />
                    </AdminLayout>
                  }
                />
                <Route
                  path="/admin/portfolio"
                  element={
                    <AdminLayout>
                      <AdminPortfolio />
                    </AdminLayout>
                  }
                />
                <Route
                  path="/admin/professions"
                  element={
                    <AdminLayout>
                      <AdminProfessions />
                    </AdminLayout>
                  }
                />
                <Route
                  path="/admin/research"
                  element={
                    <AdminLayout>
                      <AdminResearch />
                    </AdminLayout>
                  }
                />
                <Route
                  path="/admin/messages"
                  element={
                    <AdminLayout>
                      <AdminMessages />
                    </AdminLayout>
                  }
                />
                <Route
                  path="/admin/mistakes"
                  element={
                    <AdminLayout>
                      <AdminMistakes />
                    </AdminLayout>
                  }
                />
                <Route
                  path="/admin/users"
                  element={
                    <AdminLayout>
                      <AdminUsers />
                    </AdminLayout>
                  }
                />
                <Route
                  path="/admin/cv"
                  element={
                    <AdminLayout>
                      <AdminCv />
                    </AdminLayout>
                  }
                />
                <Route
                  path="/admin/blog"
                  element={
                    <AdminLayout>
                      <AdminBlog />
                    </AdminLayout>
                  }
                />
                <Route
                  path="/admin/blog/:id"
                  element={
                    <AdminLayout wide>
                      <AdminBlogEditor />
                    </AdminLayout>
                  }
                />
              </Routes>
            </AuthProvider>
          </ErrorBoundary>
        </LocaleProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
