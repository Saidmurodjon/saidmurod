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
  sortOrder: number;
}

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
