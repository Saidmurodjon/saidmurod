import { app } from "./app";
import { env } from "./config/env";
import { syncOrcidPublications } from "./services/orcidSync.service";

export default {
  port: process.env.PORT ?? 8787,
  fetch: app.fetch,
  // Cloudflare calls this on the cron schedule in wrangler.toml. An error is left
  // to propagate, so the failed run shows up in the Worker's dashboard.
  async scheduled() {
    console.log("ORCID sync:", JSON.stringify(await syncOrcidPublications(env.orcidId)));
  },
};
