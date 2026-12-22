import { Link } from "react-router-dom";
import { PageShell } from "../components/PageShell";
import { Seo } from "../components/Seo";
import { useLocale } from "../i18n/LocaleContext";

export function NotFound() {
  const { t, linkLocale } = useLocale();

  return (
    <PageShell>
      <Seo title={t("notFound.title")} description={t("notFound.description")} path="" noindex />
      <div className="mx-auto flex max-w-[860px] flex-col items-center px-5 py-24 text-center sm:px-8 sm:py-32">
        <p className="font-mono text-sm font-semibold tracking-wide text-accent">404</p>
        <h1 className="mt-3 text-4xl font-medium tracking-tight text-ink sm:text-5xl">{t("notFound.title")}</h1>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">{t("notFound.description")}</p>
        <Link
          to={`/${linkLocale}`}
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-[var(--pill-primary-ink)] transition-all duration-[250ms] hover:-translate-y-0.5 hover:scale-[1.02] hover:opacity-90"
        >
          {t("notFound.cta")}
        </Link>
      </div>
    </PageShell>
  );
}
