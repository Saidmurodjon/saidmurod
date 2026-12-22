export type PortfolioStatus = "draft" | "published";

export interface PortfolioItem {
  id: number;
  slug: string;
  title: string;
  description: string;
  categories: string[];
  techStack: string[];
  demoUrl?: string;
  githubUrl?: string;
  imageUrl?: string;
  status: PortfolioStatus;
  isFeatured: boolean;
  sortOrder: number;
}

// Public shape: already resolved to one locale by the API (?locale=uz|en|ru).
export interface Profession {
  id: number;
  slug: string;
  title: string;
  shortDescription: string;
  icon: string;
  detailIntro: string;
  skillsLabel?: string | null;
  skills: string[];
  note?: string | null;
  ctaLabel?: string | null;
  ctaPath?: string | null;
  status: PortfolioStatus;
  sortOrder: number;
}

// Admin shape: the full DB record with every translatable field in all
// three locales, used by the /admin/professions edit form.
export interface ProfessionRecord {
  id: number;
  slug: string;
  icon: string;
  ctaPath?: string | null;
  status: PortfolioStatus;
  sortOrder: number;
  titleUz: string;
  titleEn: string;
  titleRu: string;
  shortDescriptionUz: string;
  shortDescriptionEn: string;
  shortDescriptionRu: string;
  detailIntroUz: string;
  detailIntroEn: string;
  detailIntroRu: string;
  skillsLabelUz?: string | null;
  skillsLabelEn?: string | null;
  skillsLabelRu?: string | null;
  skillsUz: string[];
  skillsEn: string[];
  skillsRu: string[];
  noteUz?: string | null;
  noteEn?: string | null;
  noteRu?: string | null;
  ctaLabelUz?: string | null;
  ctaLabelEn?: string | null;
  ctaLabelRu?: string | null;
}

export interface Publication {
  id: number;
  title: string;
  authors: string;
  venue: string;
  year: number;
  url?: string;
  citationCount?: number;
  status: PortfolioStatus;
  sortOrder: number;
}

// What one ORCID sync did; `added` holds the titles of the new papers.
export interface OrcidSyncResult {
  found: number;
  added: string[];
  updated: number;
}

// List shape of a blog post: no `content`, since lists never show the full text.
export interface BlogPostSummary {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string | null;
  category: string | null;
  views: number;
  publishedAt: string | null;
  updatedAt: string;
}

// Full post as shown on /blog/:slug. `content` is raw editor HTML — sanitize
// before rendering.
export interface BlogPost extends BlogPostSummary {
  content: string;
  status: PortfolioStatus;
  createdAt: string;
}

// Public shape: locale-resolved research summary shown on /research.
export interface ResearchProfile {
  id: number;
  intro: string;
}

// Admin shape: full record with all three locales, edited as one form
// (no publish toggle — it's the site owner's identity info, always live).
export interface ResearchProfileRecord {
  id: number;
  introUz: string;
  introEn: string;
  introRu: string;
}

// Google Scholar / ORCID / Scopus / Web of Science etc. — not localized
// (label/href/id are proper nouns).
export interface ProfileLink {
  id: number;
  label: string;
  href: string;
  mono: string;
  tone: "accent" | "pulse";
  sub?: string | null;
  status: PortfolioStatus;
  sortOrder: number;
}

// Public shape: locale-resolved education timeline entry (school, lyceum,
// bachelor's, master's, PhD, ...).
export interface EducationStage {
  id: number;
  slug: string;
  label: string;
  description: string;
  year?: string | null;
  ongoing: boolean;
  status: PortfolioStatus;
  sortOrder: number;
}

export interface EducationStageRecord {
  id: number;
  slug: string;
  labelUz: string;
  labelEn: string;
  labelRu: string;
  descriptionUz: string;
  descriptionEn: string;
  descriptionRu: string;
  year?: string | null;
  ongoing: boolean;
  status: PortfolioStatus;
  sortOrder: number;
}

export interface ContactMessage {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

export interface ContactMessageRecord extends ContactMessage {
  id: number;
  isRead: boolean;
  replyText: string | null;
  repliedAt: string | null;
  createdAt: string;
}

export type Locale = "uz" | "en" | "ru";
