import { pgTable, text, integer, boolean, timestamp, serial } from "drizzle-orm/pg-core";

export const portfolioItems = pgTable("portfolio_items", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  techStack: text("tech_stack").array().notNull().default([]),
  demoUrl: text("demo_url"),
  githubUrl: text("github_url"),
  imageUrl: text("image_url"),
  status: text("status").notNull().default("draft"),
  // Curates the "Selected projects" grid on the home page — admin-picked,
  // not automatic, so home doesn't just show whichever 3 items sort first.
  isFeatured: boolean("is_featured").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// A "profession" is one of the disciplines shown on the home page and as a
// filter on /portfolio (e.g. Full-stack developer, Energy auditor). Fully
// admin-managed: title/description/icon for the card+pill, plus the detail
// page content (intro, skills, optional note and CTA button). The site is
// trilingual (uz/en/ru), so every translatable field is stored per locale —
// slug/icon/ctaPath/status/sortOrder aren't language-specific and stay single.
export const professions = pgTable("professions", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  icon: text("icon").notNull().default("code"),
  ctaPath: text("cta_path"),
  status: text("status").notNull().default("draft"),
  sortOrder: integer("sort_order").notNull().default(0),

  titleUz: text("title_uz").notNull(),
  titleEn: text("title_en").notNull(),
  titleRu: text("title_ru").notNull(),

  shortDescriptionUz: text("short_description_uz").notNull(),
  shortDescriptionEn: text("short_description_en").notNull(),
  shortDescriptionRu: text("short_description_ru").notNull(),

  detailIntroUz: text("detail_intro_uz").notNull(),
  detailIntroEn: text("detail_intro_en").notNull(),
  detailIntroRu: text("detail_intro_ru").notNull(),

  skillsLabelUz: text("skills_label_uz"),
  skillsLabelEn: text("skills_label_en"),
  skillsLabelRu: text("skills_label_ru"),

  skillsUz: text("skills_uz").array().notNull().default([]),
  skillsEn: text("skills_en").array().notNull().default([]),
  skillsRu: text("skills_ru").array().notNull().default([]),

  noteUz: text("note_uz"),
  noteEn: text("note_en"),
  noteRu: text("note_ru"),

  ctaLabelUz: text("cta_label_uz"),
  ctaLabelEn: text("cta_label_en"),
  ctaLabelRu: text("cta_label_ru"),

  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const publications = pgTable("publications", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  authors: text("authors").notNull(),
  venue: text("venue").notNull(),
  year: integer("year").notNull(),
  url: text("url"),
  citationCount: integer("citation_count").notNull().default(0),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject"),
  message: text("message").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  replyText: text("reply_text"),
  repliedAt: timestamp("replied_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
