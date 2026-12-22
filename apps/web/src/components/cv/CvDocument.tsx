// CV hujjatining o'zi: ekranda ham, PDF'da ham shu bitta belgilash ishlatiladi.
// Tartib bitta ustunda va semantik (h1 > h2 > h3), chunki rezyumeni avtomatik
// o'qiydigan tizimlar (ATS) ustunli maketda matnni aralashtirib yuboradi.
import type { ReactNode } from "react";
import { useLocale } from "../../i18n/LocaleContext";
import {
  CV_CERTIFICATES,
  CV_CONTACTS,
  CV_EDUCATION,
  CV_EXPERIENCE,
  CV_PROJECTS,
  CV_PUBLICATIONS,
  CV_RESEARCH_PROFILES,
  CV_SKILLS,
} from "./cvData";
import "../../styles/cv.css";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="cv-section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

/** Sarlavha + (ixtiyoriy) o'ngdagi sana + izoh qatori: hamma bo'limda bir xil ritm uchun. */
function Entry({ title, date, note, children }: { title: string; date?: string; note?: string; children?: ReactNode }) {
  return (
    <article className="cv-entry">
      <div className="cv-entry-head">
        <h3>{title}</h3>
        {date && <p className="cv-date">{date}</p>}
      </div>
      {note && <p className="cv-note">{note}</p>}
      {children}
    </article>
  );
}

function LinkList({ links }: { links: { href: string; label: string }[] }) {
  return (
    <ul className="cv-links">
      {links.map((link) => (
        <li key={link.href}>
          <a href={link.href}>{link.label}</a>
        </li>
      ))}
    </ul>
  );
}

/** Joriy tildagi to'liq CV. */
export function CvDocument() {
  const { t } = useLocale();

  return (
    <div className="cv-doc">
      <header className="cv-head">
        <h1>{t("cv.name")}</h1>
        <p className="cv-role">{t("cv.role")}</p>
        <p className="cv-note">{t("cv.fullName")}</p>
        <LinkList links={CV_CONTACTS} />
      </header>

      <Section title={t("cv.summary.title")}>
        <p className="prose-justify">{t("cv.summary.text")}</p>
      </Section>

      <Section title={t("cv.experience.title")}>
        {CV_EXPERIENCE.map(({ key, points }) => (
          <Entry
            key={key}
            title={t(`cv.experience.${key}.title`)}
            date={t(`cv.experience.${key}.period`)}
            note={t(`cv.experience.${key}.note`)}
          >
            <ul className="cv-points">
              {points.map((point) => (
                <li key={point}>{t(`cv.experience.${key}.${point}`)}</li>
              ))}
            </ul>
          </Entry>
        ))}
      </Section>

      <Section title={t("cv.projects.title")}>
        {CV_PROJECTS.map(({ key, tech }) => (
          <Entry key={key} title={t(`cv.projects.${key}.title`)}>
            <p className="prose-justify">{t(`cv.projects.${key}.text`)}</p>
            <p className="cv-note">{tech}</p>
          </Entry>
        ))}
      </Section>

      <Section title={t("cv.education.title")}>
        {CV_EDUCATION.map((key) => (
          <Entry
            key={key}
            title={t(`cv.education.${key}.title`)}
            date={t(`cv.education.${key}.period`)}
            note={t(`cv.education.${key}.note`)}
          />
        ))}
      </Section>

      <Section title={t("cv.certificates.title")}>
        {CV_CERTIFICATES.map((key) => (
          <Entry
            key={key}
            title={t(`cv.certificates.${key}.title`)}
            date={t(`cv.certificates.${key}.date`)}
            note={t(`cv.certificates.${key}.note`)}
          />
        ))}
      </Section>

      <Section title={t("cv.research.title")}>
        <p className="prose-justify">{t("cv.research.text")}</p>
        {CV_PUBLICATIONS.map((item) => (
          <Entry key={item.title} title={item.title} date={item.year}>
            <p className="cv-note">
              {item.before}
              <strong>{item.self}</strong>
              {item.after}
            </p>
            <p className="cv-note">{item.venue}</p>
          </Entry>
        ))}
        <LinkList links={CV_RESEARCH_PROFILES} />
      </Section>

      <Section title={t("cv.skills.title")}>
        <dl className="cv-skills">
          {CV_SKILLS.map((key) => (
            <div key={key}>
              <dt>{t(`cv.skills.${key}.label`)}</dt>
              <dd>{t(`cv.skills.${key}.items`)}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </div>
  );
}
