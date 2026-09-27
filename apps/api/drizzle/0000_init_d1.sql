CREATE TABLE `admin_users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`email` text NOT NULL,
	`password_hash` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admin_users_email_unique` ON `admin_users` (`email`);--> statement-breakpoint
CREATE TABLE `contact_messages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`subject` text,
	`message` text NOT NULL,
	`is_read` integer DEFAULT false NOT NULL,
	`reply_text` text,
	`replied_at` integer,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `education_stages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`label_uz` text NOT NULL,
	`label_en` text NOT NULL,
	`label_ru` text NOT NULL,
	`description_uz` text NOT NULL,
	`description_en` text NOT NULL,
	`description_ru` text NOT NULL,
	`year` text,
	`ongoing` integer DEFAULT false NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `education_stages_slug_unique` ON `education_stages` (`slug`);--> statement-breakpoint
CREATE TABLE `portfolio_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`categories` text DEFAULT '[]' NOT NULL,
	`tech_stack` text DEFAULT '[]' NOT NULL,
	`demo_url` text,
	`github_url` text,
	`image_url` text,
	`status` text DEFAULT 'draft' NOT NULL,
	`is_featured` integer DEFAULT false NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `portfolio_items_slug_unique` ON `portfolio_items` (`slug`);--> statement-breakpoint
CREATE TABLE `professions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`icon` text DEFAULT 'code' NOT NULL,
	`cta_path` text,
	`status` text DEFAULT 'draft' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`title_uz` text NOT NULL,
	`title_en` text NOT NULL,
	`title_ru` text NOT NULL,
	`short_description_uz` text NOT NULL,
	`short_description_en` text NOT NULL,
	`short_description_ru` text NOT NULL,
	`detail_intro_uz` text NOT NULL,
	`detail_intro_en` text NOT NULL,
	`detail_intro_ru` text NOT NULL,
	`skills_label_uz` text,
	`skills_label_en` text,
	`skills_label_ru` text,
	`skills_uz` text DEFAULT '[]' NOT NULL,
	`skills_en` text DEFAULT '[]' NOT NULL,
	`skills_ru` text DEFAULT '[]' NOT NULL,
	`note_uz` text,
	`note_en` text,
	`note_ru` text,
	`cta_label_uz` text,
	`cta_label_en` text,
	`cta_label_ru` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `professions_slug_unique` ON `professions` (`slug`);--> statement-breakpoint
CREATE TABLE `publications` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`authors` text NOT NULL,
	`venue` text NOT NULL,
	`year` integer NOT NULL,
	`url` text,
	`citation_count` integer DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'published' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `publications_title_unique` ON `publications` (`title`);--> statement-breakpoint
CREATE TABLE `research_profile` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`intro_uz` text NOT NULL,
	`intro_en` text NOT NULL,
	`intro_ru` text NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `research_profile_links` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`label` text NOT NULL,
	`href` text NOT NULL,
	`mono` text NOT NULL,
	`tone` text DEFAULT 'accent' NOT NULL,
	`sub` text,
	`status` text DEFAULT 'draft' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `research_profile_links_label_unique` ON `research_profile_links` (`label`);