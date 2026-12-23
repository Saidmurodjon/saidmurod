// JSON-LD (schema.org): Google saytni va GitHub, LinkedIn, Scholar, ORCID, Scopus
// profillarini bitta shaxsga bog'lashi uchun. Brauzerda emas, shu yerda yasaladi:
// JS ishlatmaydigan botlar ham ko'rsin.
import { SITE_NAME, SITE_URL } from "./blog";

/**
 * Sayt egasi. alternateName'da odamlar qidiradigan yozilishlar bor (Hamdam, Xamdamov,
 * Khamdamov, kirillcha), aks holda ularni sahifadagi ismga bog'laydigan belgi qolmaydi.
 */
export const PERSON = {
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: SITE_NAME,
  alternateName: [
    "Saidmurod",
    "Hamdam",
    "Saidmurodjon",
    "Xamdamov",
    "Khamdamov",
    "Saidmurodjon Xamdamov",
    "Saidmurodjon Khamdamov",
    "Elmurod o'g'li",
    "Elmurodjon o'g'li",
    "Xamdamov Saidmurodjon Elmurod o'g'li",
    "Khamdamov Saidmurodjon Elmurod o'g'li",
    "Саидмурод Хамдам",
    "Саидмуроджон Хамдамов",
    "Хамдамов Саидмуроджон Элмурод угли",
  ],
  givenName: "Saidmurodjon",
  familyName: "Xamdamov",
  additionalName: "Elmurod o'g'li",
  url: SITE_URL,
  jobTitle: ["Full-stack developer", "Energy auditor", "Power-engineering researcher"],
  email: "mailto:info@saidmurod.com",
  telephone: "+998911312071",
  sameAs: [
    "https://github.com/Saidmurodjon",
    "https://www.linkedin.com/in/saidmurodjon/",
    "https://www.instagram.com/saidmurodjon.khamdamov/",
    "https://t.me/saidmurod_hamdam",
    "https://scholar.google.com/citations?user=BaANHkUAAAAJ&hl=en",
    "https://orcid.org/0009-0001-5136-5830",
    "https://www.scopus.com/authid/detail.uri?authorId=59227849800",
    "https://www.webofscience.com/wos/author/record/QQC-3251-2026",
  ],
};

/** Bosh sahifa: sayt nomi (qidiruv natijasida domen o'rniga chiqadi) va egasi. */
export function homeSchema(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        alternateName: "saidmurod.com",
        url: `${SITE_URL}/`,
        inLanguage: ["uz", "en", "ru"],
        publisher: { "@id": PERSON["@id"] },
      },
      PERSON,
    ],
  };
}

/** "Men haqimda": sahifa aynan shu shaxs haqida ekanini bildiradi. */
export function profileSchema(): Record<string, unknown> {
  return { "@context": "https://schema.org", "@type": "ProfilePage", mainEntity: PERSON };
}
