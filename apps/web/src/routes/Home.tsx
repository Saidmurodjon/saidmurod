// Bosh sahifa: tanishtiruv, yo'nalishlar, so'nggi yozuv va nashrlar, bog'lanish.
import { PageShell } from "../components/PageShell";
import { Seo } from "../components/Seo";
import { PersonSchema } from "../components/PersonSchema";
import { Hero } from "../components/Hero";
import { Professions } from "../components/Professions";
import { LATEST_COUNT, LatestSection } from "../components/LatestSection";
import { ContactSection } from "../components/ContactSection";
import { useLocale } from "../i18n/LocaleContext";
import { useBlogPosts } from "../hooks/useBlogPosts";
import { usePublications } from "../hooks/usePublications";

// Yozuv va nashrlar shu yerda bir marta olinadi: Hero sonini, LatestSection ro'yxatini ko'rsatadi.
export function Home() {
  const { t } = useLocale();
  const { items: publications } = usePublications();
  const { posts, total, error } = useBlogPosts(LATEST_COUNT);
  return (
    <PageShell>
      <Seo title={t("seo.home.title")} description={t("seo.home.description")} path="" titleIncludesSiteName />
      <PersonSchema />
      <Hero postCount={total} publicationCount={publications?.length} />
      <Professions />
      <LatestSection posts={error ? [] : posts} publications={publications} />
      <ContactSection />
    </PageShell>
  );
}
