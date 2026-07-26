import { BrowserRouter, Navigate, Route, Routes, useParams } from "react-router-dom";
import { ThemeProvider } from "./theme/ThemeContext";
import { LocaleProvider } from "./i18n/LocaleContext";
import { LocaleLayout } from "./i18n/LocaleLayout";
import { Home } from "./routes/Home";
import { About } from "./routes/About";
import { ProfessionPage } from "./routes/ProfessionPage";
import { PortfolioPage } from "./routes/PortfolioPage";
import { ResearchPage } from "./routes/ResearchPage";
import { ContactPage } from "./routes/ContactPage";
import { AdminLogin } from "./admin/AdminLogin";
import { AdminLayout } from "./admin/AdminLayout";
import { AdminDashboard } from "./admin/AdminDashboard";
import { AdminPortfolio } from "./admin/AdminPortfolio";
import { AdminProfessions } from "./admin/AdminProfessions";
import { AdminResearch } from "./admin/AdminResearch";
import { AdminContactChannels } from "./admin/AdminContactChannels";
import { AdminMessages } from "./admin/AdminMessages";

function ProfessionPageRoute() {
  const { slug } = useParams<{ slug: string }>();
  return <ProfessionPage slug={slug ?? ""} />;
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <LocaleProvider>
          <Routes>
            <Route path="/" element={<Navigate to="/en" replace />} />

            <Route path="/:locale" element={<LocaleLayout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="professions/:slug" element={<ProfessionPageRoute />} />
              <Route path="portfolio" element={<PortfolioPage />} />
              <Route path="research" element={<ResearchPage />} />
              <Route path="contact" element={<ContactPage />} />
            </Route>

            <Route path="/admin/login" element={<AdminLogin />} />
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
              path="/admin/contact-info"
              element={
                <AdminLayout>
                  <AdminContactChannels />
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
          </Routes>
        </LocaleProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
