// /:locale/privacy — sayt qanday ma'lumot saqlashi haqida qisqa sahifa. Google
// OAuth rozilik ekrani ham shu manzilni talab qiladi, shuning uchun u indekslanadi.
// Bu yerda faqat kodda haqiqatan bor narsa yoziladi: yangi maydon yoki xizmat
// qo'shilsa, `privacy` matnlari ham o'zgaradi.
import { Link } from "react-router-dom";
import { PageShell } from "../components/PageShell";
import { Seo } from "../components/Seo";
import { inlineLink } from "../components/auth/styles";
import { useScrollTop } from "../components/auth/useScrollTop";
import { useLocale } from "../i18n/LocaleContext";

const SECTIONS: { key: string; items: string[] }[] = [
  { key: "stored", items: ["profile", "password", "provider", "telegram", "session", "contact", "mistake"] },
  { key: "why", items: [] },
  { key: "notStored", items: [] },
  { key: "services", items: ["cloudflare", "resend", "providers"] },
  { key: "browser", items: [] },
];

export function PrivacyPage() {
  const { t, locale } = useLocale();
  useScrollTop();

  return (
    <PageShell>
      <Seo title={t("seo.privacy.title")} description={t("seo.privacy.description")} path="/privacy" />
      <div className="mx-auto max-w-[760px] px-5 py-9 sm:px-8 sm:py-20">
        <h1 className="text-balance text-3xl font-medium tracking-tight text-ink sm:text-5xl">{t("privacy.title")}</h1>
        <p className="mt-3 text-sm text-muted">{t("privacy.updated")}</p>
        <p className="prose-justify mt-6 text-lg leading-relaxed text-muted">{t("privacy.intro")}</p>

        {SECTIONS.map((section) => (
          <section key={section.key} className="mt-9">
            <h2 className="text-xl font-medium text-ink">{t(`privacy.${section.key}.title`)}</h2>
            <p className="prose-justify mt-3 leading-relaxed text-muted">{t(`privacy.${section.key}.text`)}</p>
            {section.items.length > 0 && (
              <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 leading-relaxed text-muted marker:text-accent">
                {section.items.map((item) => (
                  <li key={item} className="prose-justify">{t(`privacy.${section.key}.${item}`)}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <section className="mt-9">
          <h2 className="text-xl font-medium text-ink">{t("privacy.delete.title")}</h2>
          <p className="prose-justify mt-3 leading-relaxed text-muted">{t("privacy.delete.text")}</p>
          <Link to={`/${locale}/account`} className={`${inlineLink} mt-2 inline-flex min-h-11 items-center`}>
            {t("privacy.delete.link")}
          </Link>
        </section>

        <section className="mt-7">
          <h2 className="text-xl font-medium text-ink">{t("privacy.contact.title")}</h2>
          <p className="mt-3 leading-relaxed text-muted">
            {t("privacy.contact.text")}{" "}
            <a href="mailto:info@saidmurod.com" className={inlineLink}>
              info@saidmurod.com
            </a>
          </p>
        </section>
      </div>
    </PageShell>
  );
}
