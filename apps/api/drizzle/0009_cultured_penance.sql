CREATE TABLE IF NOT EXISTS "contact_channels" (
	"id" serial PRIMARY KEY NOT NULL,
	"icon_key" text NOT NULL,
	"group" text DEFAULT 'direct' NOT NULL,
	"value" text NOT NULL,
	"href" text NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
