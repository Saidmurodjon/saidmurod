export type PortfolioStatus = "draft" | "published";

export interface PortfolioItem {
  id: number;
  slug: string;
  title: string;
  description: string;
  category: string;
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
