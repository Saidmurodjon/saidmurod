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
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// A "profession" is one of the disciplines shown on the home page and as a
// filter on /portfolio (e.g. Full-stack developer, Energy auditor). Fully
// admin-managed: title/description/icon for the card+pill, plus the detail
// page content (intro, skills, optional note and CTA button).
export const professions = pgTable("professions", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  shortDescription: text("short_description").notNull(),
  icon: text("icon").notNull().default("code"),
  detailIntro: text("detail_intro").notNull(),
  skillsLabel: text("skills_label"),
  skills: text("skills").array().notNull().default([]),
  note: text("note"),
  ctaLabel: text("cta_label"),
  ctaPath: text("cta_path"),
  status: text("status").notNull().default("draft"),
  sortOrder: integer("sort_order").notNull().default(0),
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
