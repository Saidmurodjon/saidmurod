import { PageShell } from "../components/PageShell";
import { Seo } from "../components/Seo";
import { PersonSchema } from "../components/PersonSchema";
import { Hero } from "../components/Hero";
import { Professions } from "../components/Professions";
import { Portfolio } from "../components/Portfolio";
import { ContactSection } from "../components/ContactSection";
import { useLocale } from "../i18n/LocaleContext";

export function Home() {
  const { t } = useLocale();
  return (
    <PageShell>
      <Seo title={t("seo.home.title")} description={t("seo.home.description")} path="" titleIncludesSiteName />
      <PersonSchema />
      <Hero />
      <Professions />
      <Portfolio />
      <ContactSection />
    </PageShell>
  );
}
