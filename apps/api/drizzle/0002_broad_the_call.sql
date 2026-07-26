CREATE TABLE IF NOT EXISTS "professions" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"short_description" text NOT NULL,
	"icon" text DEFAULT 'code' NOT NULL,
	"detail_intro" text NOT NULL,
	"skills_label" text,
	"skills" text[] DEFAULT '{}' NOT NULL,
	"note" text,
	"cta_label" text,
	"cta_path" text,
	"status" text DEFAULT 'draft' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "professions_slug_unique" UNIQUE("slug")
);
