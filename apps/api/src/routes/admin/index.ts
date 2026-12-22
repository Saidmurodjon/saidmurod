import { Hono } from "hono";
import { adminAuthRoutes } from "./auth.routes";
import { adminPortfolioRoutes } from "./portfolio.routes";
import { adminProfessionsRoutes } from "./professions.routes";
import { adminContactRoutes } from "./contact.routes";
import { adminResearchProfileRoutes } from "./researchProfile.routes";
import { adminResearchProfileLinksRoutes } from "./researchProfileLinks.routes";
import { adminEducationStagesRoutes } from "./educationStages.routes";
import { adminPublicationsRoutes } from "./publications.routes";
import { adminBlogRoutes } from "./blog.routes";
import { adminCvRoutes } from "./cv.routes";
import { adminUsersRoutes } from "./users.routes";

export const adminRoutes = new Hono()
  .route("/auth", adminAuthRoutes)
  .route("/portfolio", adminPortfolioRoutes)
  .route("/professions", adminProfessionsRoutes)
  .route("/contact", adminContactRoutes)
  .route("/research-profile", adminResearchProfileRoutes)
  .route("/research-links", adminResearchProfileLinksRoutes)
  .route("/education-stages", adminEducationStagesRoutes)
  .route("/publications", adminPublicationsRoutes)
  .route("/blog", adminBlogRoutes)
  .route("/cv", adminCvRoutes)
  .route("/users", adminUsersRoutes);
