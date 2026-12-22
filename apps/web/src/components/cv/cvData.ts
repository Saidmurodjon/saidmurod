// CV'ning tarjima qilinmaydigan qismi: havolalar, texnologiya nomlari, nashrlar.
// Matnlar i18n'dagi "cv" bo'limida. Hech narsa API'dan olinmaydi: PDF sahifaning
// o'zidan chop etiladi va har safar bir xil chiqishi kerak.
import type { Locale } from "@saidmurod/shared";

/** Yuklab olinadigan PDF manzili; scripts/cv-pdf.ts fayllarni shu nom bilan yozadi. */
export function cvPdfPath(locale: Locale): string {
  return `/cv/Saidmurod-Hamdam-CV-${locale}.pdf`;
}

// Footer.tsx'dagi qiymatlar bilan bir xil. Chop etilgan nusxada havola
// bosilmaydi, shuning uchun manzilning o'zi ko'rinadi.
export const CV_CONTACTS = [
  { href: "mailto:info@saidmurod.com", label: "info@saidmurod.com" },
  { href: "tel:+998911312071", label: "+998 91 131 20 71" },
  { href: "https://saidmurod.com", label: "saidmurod.com" },
  { href: "https://t.me/saidmurod_hamdam", label: "t.me/saidmurod_hamdam" },
  { href: "https://github.com/Saidmurodjon", label: "github.com/Saidmurodjon" },
  { href: "https://www.linkedin.com/in/saidmurodjon/", label: "linkedin.com/in/saidmurodjon" },
];

export const CV_RESEARCH_PROFILES = [
  { href: "https://scholar.google.com/citations?user=BaANHkUAAAAJ&hl=en", label: "Google Scholar" },
  { href: "https://orcid.org/0009-0001-5136-5830", label: "ORCID 0009-0001-5136-5830" },
  { href: "https://www.scopus.com/authid/detail.uri?authorId=59227849800", label: "Scopus 59227849800" },
  { href: "https://www.webofscience.com/wos/author/record/QQC-3251-2026", label: "Web of Science QQC-3251-2026" },
];

/** `points` — i18n'dagi cv.experience.<key>.<point> kalitlari. */
export const CV_EXPERIENCE = [
  { key: "dev", points: ["scope", "stack", "clients"] },
  { key: "audit", points: ["scope", "work", "confidential"] },
];

export const CV_PROJECTS = [
  { key: "yres", tech: "React, TypeScript, Hono, PostgreSQL, Drizzle, Cloudflare Workers" },
  { key: "monitoring", tech: "React, Redux Toolkit, Chart.js, Socket.io, Express, Prisma, PostgreSQL" },
  { key: "hisobkit", tech: "Flutter, Dart, Drift, Riverpod, SQLCipher" },
  { key: "bot", tech: "Node.js, Telegraf, PostgreSQL, pg-boss, yt-dlp, ffmpeg, Docker" },
  { key: "hackathon", tech: "React, Tailwind CSS, React Router, Axios" },
];

export const CV_EDUCATION = ["phd", "master", "bachelor"];
export const CV_CERTIFICATES = ["buildings", "industry", "advanced", "basic"];

// Nashr sarlavhasi va mualliflar asl holicha, tarjimasiz. `self` — egasining shu
// nashrdagi yozilishi (ikkalasida har xil), ro'yxatda qalin ko'rsatish uchun.
// 2025-yilgi "Simulation model..." nashri ataylab yo'q: bazadagi mualliflar
// ro'yxatida egasining ismi ko'rinmaydi.
export const CV_PUBLICATIONS = [
  {
    year: "2025",
    title: "Modeling and predicting the thermal state of a transformer through an adaptive intelligent approach",
    before: "M. Mukhammadjonov, Y. Dilmurod, O. Kutbidinov, ",
    self: "K. Saidmurodjon",
    after: ", et al.",
    venue: "Vibroengineering Procedia",
  },
  {
    year: "2024",
    title: "Development of an algorithm for identifying asymmetric processes in electric distribution networks",
    before: "D. Yusupov, A. Muminov, O. Kutbidinov, M. Anorboyev, ",
    self: "S. Khamdamov",
    after: "",
    venue: "ICTEA: International Conference on Thermal Engineering",
  },
];

export const CV_SKILLS = ["dev", "databases", "energy", "power", "data"];
