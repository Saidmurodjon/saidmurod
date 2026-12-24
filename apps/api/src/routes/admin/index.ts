import { Hono } from "hono";
import { csrf } from "hono/csrf";
import { env } from "../../config/env";
import { adminAuthRoutes } from "./auth.routes";
import { adminPortfolioRoutes } from "./portfolio.routes";
import { adminProfessionsRoutes } from "./professions.routes";
import { adminContactRoutes } from "./contact.routes";
import { adminMistakesRoutes } from "./mistakes.routes";
import { adminResearchProfileRoutes } from "./researchProfile.routes";
import { adminResearchProfileLinksRoutes } from "./researchProfileLinks.routes";
import { adminEducationStagesRoutes } from "./educationStages.routes";
import { adminPublicationsRoutes } from "./publications.routes";
import { adminBlogRoutes } from "./blog.routes";
import { adminCvRoutes } from "./cv.routes";
import { adminUsersRoutes } from "./users.routes";

// SameSite=Lax already stops other sites from using the admin cookie, but our own
// subdomains count as the same site. JSON and PATCH/DELETE calls need a CORS
// preflight; this covers what doesn't: file uploads and POSTs without a body.
export const adminRoutes = new Hono()
  .use("*", csrf({ origin: (origin) => origin === env.webBaseUrl }))
  .route("/auth", adminAuthRoutes)
  .route("/portfolio", adminPortfolioRoutes)
  .route("/professions", adminProfessionsRoutes)
  .route("/contact", adminContactRoutes)
  .route("/mistakes", adminMistakesRoutes)
  .route("/research-profile", adminResearchProfileRoutes)
  .route("/research-links", adminResearchProfileLinksRoutes)
  .route("/education-stages", adminEducationStagesRoutes)
  .route("/publications", adminPublicationsRoutes)
  .route("/blog", adminBlogRoutes)
  .route("/cv", adminCvRoutes)
  .route("/users", adminUsersRoutes);
