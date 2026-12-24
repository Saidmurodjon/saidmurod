// Cloudflare D1 (SQLite) schema. Moved off Neon because its free tier scales
// to zero and the first request after idle paid a multi-second cold start;
// D1 is bound directly to the Worker, so there is no wake-up and no network hop.
// SQLite lacks some Postgres types, so: text[] → JSON text (`jsonArray`),
// boolean → 0/1 integer (`flag`), timestamp → unix-seconds integer (`timestamp`).
// Drizzle maps these back to string[] / boolean / Date in JS, so services and
// the API response shape are unchanged.
import { sql } from "drizzle-orm";
import { sqliteTable, text, integer, primaryKey, index } from "drizzle-orm/sqlite-core";

// Replaces Postgres `serial` — an INTEGER PRIMARY KEY is SQLite's rowid alias.
const id = () => integer("id").primaryKey({ autoIncrement: true });

// List columns (categories, tech stack, skills) — SQLite has no array type.
const jsonArray = (name: string) =>
  text(name, { mode: "json" }).$type<string[]>().notNull().default(sql`'[]'`);

const flag = (name: string) => integer(name, { mode: "boolean" });

const timestamp = (name: string) => integer(name, { mode: "timestamp" });
// DB-side default via unixepoch(), the SQLite equivalent of defaultNow().
const createdTimestamp = (name: string) => timestamp(name).notNull().default(sql`(unixepoch())`);

export const portfolioItems = sqliteTable("portfolio_items", {
  id: id(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  // A project can belong to more than one discipline (e.g. YRES is both
  // "developer" and "energy-audit") — free-text slugs, expected to match
  // professions.slug by convention, but no FK (see professions comment above).
  categories: jsonArray("categories"),
  techStack: jsonArray("tech_stack"),
  demoUrl: text("demo_url"),
  githubUrl: text("github_url"),
  imageUrl: text("image_url"),
  status: text("status").notNull().default("draft"),
  // Curates the "Selected projects" grid on the home page — admin-picked,
  // not automatic, so home doesn't just show whichever 3 items sort first.
  isFeatured: flag("is_featured").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdTimestamp("created_at"),
  updatedAt: createdTimestamp("updated_at"),
});

// A "profession" is one of the disciplines shown on the home page and as a
// filter on /portfolio (e.g. Full-stack developer, Energy auditor). Fully
// admin-managed: title/description/icon for the card+pill, plus the detail
// page content (intro, skills, optional note and CTA button). The site is
// trilingual (uz/en/ru), so every translatable field is stored per locale —
// slug/icon/ctaPath/status/sortOrder aren't language-specific and stay single.
export const professions = sqliteTable("professions", {
  id: id(),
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

  skillsUz: jsonArray("skills_uz"),
  skillsEn: jsonArray("skills_en"),
  skillsRu: jsonArray("skills_ru"),

  noteUz: text("note_uz"),
  noteEn: text("note_en"),
  noteRu: text("note_ru"),

  ctaLabelUz: text("cta_label_uz"),
  ctaLabelEn: text("cta_label_en"),
  ctaLabelRu: text("cta_label_ru"),

  createdAt: createdTimestamp("created_at"),
  updatedAt: createdTimestamp("updated_at"),
});

export const publications = sqliteTable("publications", {
  id: id(),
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
  // The paper's id in ORCID, so the sync recognises it after its title is edited here.
  orcidPutCode: integer("orcid_put_code").unique(),
});

// Singleton "about my research" summary shown on /research — always live,
// no publish toggle (it's identity info, not a list of items).
export const researchProfile = sqliteTable("research_profile", {
  id: id(),
  introUz: text("intro_uz").notNull(),
  introEn: text("intro_en").notNull(),
  introRu: text("intro_ru").notNull(),
  updatedAt: createdTimestamp("updated_at"),
});

// Google Scholar / ORCID / Scopus / Web of Science profile cards — label,
// href and the id shown as `sub` are proper nouns/identifiers, not translated.
export const researchProfileLinks = sqliteTable("research_profile_links", {
  id: id(),
  // Unique so the seed script's onConflictDoNothing is actually idempotent
  // (same bug class as publications.title/contact_channels.icon_key — this
  // table had no unique key at all, so re-running the seed had silently
  // duplicated every row).
  label: text("label").notNull().unique(),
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
export const educationStages = sqliteTable("education_stages", {
  id: id(),
  slug: text("slug").notNull().unique(),
  labelUz: text("label_uz").notNull(),
  labelEn: text("label_en").notNull(),
  labelRu: text("label_ru").notNull(),
  descriptionUz: text("description_uz").notNull(),
  descriptionEn: text("description_en").notNull(),
  descriptionRu: text("description_ru").notNull(),
  year: text("year"),
  ongoing: flag("ongoing").notNull().default(false),
  status: text("status").notNull().default("draft"),
  sortOrder: integer("sort_order").notNull().default(0),
});

// Blog posts, moved here from the separate blog.saidmurod.com app (its own D1
// database) so one site and one admin panel own them. Uzbek-only, hence no
// per-locale columns. `content` is editor HTML and is sanitized in the browser
// at render time — never output it unsanitized.
export const blogPosts = sqliteTable("blog_posts", {
  id: id(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull().default(""),
  content: text("content").notNull(),
  // Null when the post has no cover; link previews then use a site-wide image.
  coverImage: text("cover_image"),
  category: text("category"),
  status: text("status").notNull().default("draft"),
  views: integer("views").notNull().default(0),
  // Null until first published, so drafts never carry a misleading date.
  publishedAt: timestamp("published_at"),
  createdAt: createdTimestamp("created_at"),
  updatedAt: createdTimestamp("updated_at"),
});

// The old blog's subscriber list, kept for later: nothing reads or mails it
// yet. The token and `unsubscribedAt` are preserved so that anyone who opted
// out is never mailed again if the newsletter returns.
export const blogSubscribers = sqliteTable("blog_subscribers", {
  id: id(),
  email: text("email").notNull().unique(),
  unsubscribeToken: text("unsubscribe_token").notNull().unique(),
  unsubscribedAt: timestamp("unsubscribed_at"),
  createdAt: createdTimestamp("created_at"),
});

export const contactMessages = sqliteTable("contact_messages", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject"),
  message: text("message").notNull(),
  isRead: flag("is_read").notNull().default(false),
  replyText: text("reply_text"),
  repliedAt: timestamp("replied_at"),
  createdAt: createdTimestamp("created_at"),
});

// Mistakes that visitors point out on the page (Ctrl+Enter or the footer link).
// Separate from contact_messages: there is no sender to reply to.
export const mistakeReports = sqliteTable("mistake_reports", {
  id: id(),
  pagePath: text("page_path").notNull(),
  quote: text("quote"),
  // Text around the quote: a single word can occur many times on a page.
  context: text("context"),
  comment: text("comment"),
  resolvedAt: timestamp("resolved_at"),
  createdAt: createdTimestamp("created_at"),
});

// Links to the CV that the owner sent in answer to a request; at most one per
// message. Hashed like the other emailed keys. `devices` holds the hashed cookies
// of the browsers that opened the link (services/cvLink.service.ts).
export const cvLinks = sqliteTable("cv_links", {
  messageId: integer("message_id")
    .primaryKey()
    .references(() => contactMessages.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  access: text("access", { enum: ["view", "download"] }).notNull(),
  devices: jsonArray("devices"),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: createdTimestamp("created_at"),
});

export const adminUsers = sqliteTable("admin_users", {
  id: id(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: createdTimestamp("created_at"),
});

// Visitor accounts. Deliberately separate from admin_users: a visitor must
// never be able to turn into an admin through a shared table, id or token.
export const users = sqliteTable("users", {
  // Random UUID rather than a rowid, so ids say nothing about how many there are.
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  // Always stored lowercased. Null for Telegram-only accounts (SQLite allows
  // many NULLs under a unique index).
  email: text("email").unique(),
  emailVerified: flag("email_verified").notNull().default(false),
  // Null when the account only signs in through an external provider.
  passwordHash: text("password_hash"),
  picture: text("picture"),
  // Set by hand to lock an account out; nothing in the UI writes it yet.
  blockedAt: timestamp("blocked_at"),
  createdAt: createdTimestamp("created_at"),
});

// External accounts linked to a visitor; one visitor can have several.
export const userIdentities = sqliteTable(
  "user_identities",
  {
    provider: text("provider", { enum: ["google", "github", "telegram"] }).notNull(),
    // The provider's own permanent user id (emails and usernames can change hands).
    subject: text("subject").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: createdTimestamp("created_at"),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.provider, table.subject] }),
    userIdx: index("user_identities_user_idx").on(table.userId),
  }),
);

// Signed-in browsers. Only the token's SHA-256 is kept, so a leaked database
// copy cannot be replayed as a cookie.
export const userSessions = sqliteTable(
  "user_sessions",
  {
    tokenHash: text("token_hash").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: createdTimestamp("created_at"),
  },
  (table) => ({ userIdx: index("user_sessions_user_idx").on(table.userId) }),
);

// Single-use links sent by email (confirm address, reset password). Hashed for
// the same reason as sessions; the row is deleted when the link is used.
export const userTokens = sqliteTable(
  "user_tokens",
  {
    tokenHash: text("token_hash").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    purpose: text("purpose", { enum: ["verify", "reset"] }).notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: createdTimestamp("created_at"),
  },
  (table) => ({ userIdx: index("user_tokens_user_idx").on(table.userId) }),
);

// Telegram sign-ins in progress (about 10 minutes each): the site creates the
// row, opening the bot claims it, pressing the button there confirms it, and
// the site's next poll consumes it. The Telegram name is only held here until
// the account is created.
export const telegramLogins = sqliteTable("telegram_logins", {
  nonceHash: text("nonce_hash").primaryKey(),
  claimedBy: text("claimed_by"),
  claimedName: text("claimed_name"),
  confirmedAt: timestamp("confirmed_at"),
  // Shown in the bot so people can recognise their own request.
  device: text("device"),
  place: text("place"),
  createdAt: createdTimestamp("created_at"),
});

// Attempt counters. In the database because Worker isolates don't share
// memory, so an in-memory counter is trivially bypassed.
export const authThrottle = sqliteTable(
  "auth_throttle",
  {
    key: text("key").primaryKey(),
    count: integer("count").notNull(),
    windowStart: timestamp("window_start").notNull(),
  },
  (table) => ({ windowIdx: index("auth_throttle_window_idx").on(table.windowStart) }),
);
