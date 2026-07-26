-- A project can now belong to more than one discipline (e.g. YRES is both
-- "developer" and "energy-audit"). Replace the single `category` column
-- with a `categories` array, backfilling existing rows before dropping the
-- old column so no data is lost.
ALTER TABLE "portfolio_items" ADD COLUMN "categories" text[] DEFAULT '{}' NOT NULL;
--> statement-breakpoint
UPDATE "portfolio_items" SET "categories" = ARRAY["category"] WHERE "category" IS NOT NULL;
--> statement-breakpoint
ALTER TABLE "portfolio_items" DROP COLUMN "category";
