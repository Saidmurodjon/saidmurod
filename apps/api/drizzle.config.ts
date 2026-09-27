import { defineConfig } from "drizzle-kit";

// Only used to generate SQL migrations; they are applied with
// `wrangler d1 migrations apply` (see package.json), so no credentials here.
export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "sqlite",
});
