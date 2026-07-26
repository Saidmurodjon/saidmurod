CREATE TABLE IF NOT EXISTS "education_stages" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"label_uz" text NOT NULL,
	"label_en" text NOT NULL,
	"label_ru" text NOT NULL,
	"description_uz" text NOT NULL,
	"description_en" text NOT NULL,
	"description_ru" text NOT NULL,
	"year" text,
	"ongoing" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "education_stages_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "research_profile" (
	"id" serial PRIMARY KEY NOT NULL,
	"intro_uz" text NOT NULL,
	"intro_en" text NOT NULL,
	"intro_ru" text NOT NULL,
	"affiliation_uz" text NOT NULL,
	"affiliation_en" text NOT NULL,
	"affiliation_ru" text NOT NULL,
	"interests_uz" text[] DEFAULT '{}' NOT NULL,
	"interests_en" text[] DEFAULT '{}' NOT NULL,
	"interests_ru" text[] DEFAULT '{}' NOT NULL,
	"citations" integer DEFAULT 0 NOT NULL,
	"h_index" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "research_profile_links" (
	"id" serial PRIMARY KEY NOT NULL,
	"label" text NOT NULL,
	"href" text NOT NULL,
	"mono" text NOT NULL,
	"tone" text DEFAULT 'accent' NOT NULL,
	"sub" text,
	"status" text DEFAULT 'draft' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "publications" ADD COLUMN "status" text DEFAULT 'published' NOT NULL;