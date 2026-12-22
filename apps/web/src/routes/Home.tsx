// Bosh sahifa: tanishtiruv, yo'nalishlar, so'nggi yozuv va nashrlar, bog'lanish.
import { PageShell } from "../components/PageShell";
import { Seo } from "../components/Seo";
import { PersonSchema } from "../components/PersonSchema";
import { Hero } from "../components/Hero";
import { Professions } from "../components/Professions";
import { LatestSection } from "../components/LatestSection";
import { ContactSection } from "../components/ContactSection";
import { useLocale } from "../i18n/LocaleContext";
import { usePublications } from "../hooks/usePublications";

// Nashrlar shu yerda bir marta olinadi: Hero raqamini, LatestSection ro'yxatini ko'rsatadi.
export function Home() {
  const { t } = useLocale();
  const { items: publications } = usePublications();
  return (
    <PageShell>
      <Seo title={t("seo.home.title")} description={t("seo.home.description")} path="" titleIncludesSiteName />
      <PersonSchema />
      <Hero publicationCount={publications?.length} />
      <Professions />
      <LatestSection publications={publications} />
      <ContactSection />
    </PageShell>
  );
}
