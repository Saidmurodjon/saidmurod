import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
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
import { AdminPortfolio } from "./admin/AdminPortfolio";
import { AdminMessages } from "./admin/AdminMessages";
import { PROFESSION_SLUGS } from "./data/professions";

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
              <Route path={`professions/${PROFESSION_SLUGS.developer}`} element={<ProfessionPage professionKey="developer" />} />
              <Route path={`professions/${PROFESSION_SLUGS.energyAudit}`} element={<ProfessionPage professionKey="energyAudit" />} />
              <Route path={`professions/${PROFESSION_SLUGS.researcher}`} element={<ProfessionPage professionKey="researcher" />} />
              <Route path={`professions/${PROFESSION_SLUGS.dataScience}`} element={<ProfessionPage professionKey="dataScience" />} />
              <Route path="portfolio" element={<PortfolioPage />} />
              <Route path="research" element={<ResearchPage />} />
              <Route path="contact" element={<ContactPage />} />
            </Route>

            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin/portfolio"
              element={
                <AdminLayout>
                  <AdminPortfolio />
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
