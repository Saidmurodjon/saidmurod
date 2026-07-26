import { pgTable, text, integer, boolean, timestamp, serial } from "drizzle-orm/pg-core";

export const portfolioItems = pgTable("portfolio_items", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  // A project can belong to more than one discipline (e.g. YRES is both
  // "developer" and "energy-audit") — free-text slugs, expected to match
  // professions.slug by convention, but no FK (see professions comment above).
  categories: text("categories").array().notNull().default([]),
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
  // Unique so admin creates + the seed script can both use
  // onConflictDoNothing to stay idempotent (this table previously had no
  // unique key at all, so re-running the seed silently duplicated every row).
  title: text("title").notNull().unique(),
  authors: text("authors").notNull(),
  venue: text("venue").notNull(),
  year: integer("year").notNull(),
  url: text("url"),
  citationCount: integer("citation_count").notNull().default(0),
  // Defaults to "published" (unlike portfolio_items/professions, which
  // default to "draft") so adding this column doesn't retroactively hide
  // the publications that were already live; new admin-created rows are
  // defaulted to "draft" at the application layer instead (see
  // routes/admin/publications.routes.ts).
  status: text("status").notNull().default("published"),
  sortOrder: integer("sort_order").notNull().default(0),
});

// Singleton "about my research" summary shown on /research — always live,
// no publish toggle (it's identity info, not a list of items).
export const researchProfile = pgTable("research_profile", {
  id: serial("id").primaryKey(),
  introUz: text("intro_uz").notNull(),
  introEn: text("intro_en").notNull(),
  introRu: text("intro_ru").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Google Scholar / ORCID / Scopus / Web of Science profile cards — label,
// href and the id shown as `sub` are proper nouns/identifiers, not translated.
export const researchProfileLinks = pgTable("research_profile_links", {
  id: serial("id").primaryKey(),
  label: text("label").notNull(),
  href: text("href").notNull(),
  mono: text("mono").notNull(),
  tone: text("tone").notNull().default("accent"),
  sub: text("sub"),
  status: text("status").notNull().default("draft"),
  sortOrder: integer("sort_order").notNull().default(0),
});

// Replaces the previously-fixed bachelor/master/phd tuple — shared by both
// ResearchPage's accordion and About's education list, so admin can add
// stages (e.g. school, lyceum) without a code change.
export const educationStages = pgTable("education_stages", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  labelUz: text("label_uz").notNull(),
  labelEn: text("label_en").notNull(),
  labelRu: text("label_ru").notNull(),
  descriptionUz: text("description_uz").notNull(),
  descriptionEn: text("description_en").notNull(),
  descriptionRu: text("description_ru").notNull(),
  year: text("year"),
  ongoing: boolean("ongoing").notNull().default(false),
  status: text("status").notNull().default("draft"),
  sortOrder: integer("sort_order").notNull().default(0),
});

// Email/phone/Telegram/GitHub/LinkedIn/Instagram etc. shown on /contact,
// the home contact teaser and the footer — single source of truth so
// admin can publish/unpublish/reorder/edit them from one place instead
// of them being hardcoded in three components. `iconKey` must match one
// of the keys in data/contactIcons.tsx (validated in the admin route,
// not the DB) so the frontend knows which glyph to render. `group`
// splits the list into the two sections shown on /contact ("direct" —
// email/phone/Telegram — vs "social" — GitHub/LinkedIn/Instagram).
export const contactChannels = pgTable("contact_channels", {
  id: serial("id").primaryKey(),
  // Unique so the seed script's onConflictDoNothing is actually
  // idempotent (see the publications.title comment above for the bug
  // this exact omission caused there).
  iconKey: text("icon_key").notNull().unique(),
  group: text("group").notNull().default("direct"),
  value: text("value").notNull(),
  href: text("href").notNull(),
  status: text("status").notNull().default("draft"),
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
