import { Hono } from "hono";
import { adminAuthRoutes } from "./auth.routes";
import { adminPortfolioRoutes } from "./portfolio.routes";
import { adminProfessionsRoutes } from "./professions.routes";
import { adminContactRoutes } from "./contact.routes";
import { adminResearchProfileRoutes } from "./researchProfile.routes";
import { adminResearchProfileLinksRoutes } from "./researchProfileLinks.routes";
import { adminEducationStagesRoutes } from "./educationStages.routes";
import { adminPublicationsRoutes } from "./publications.routes";
import { adminContactChannelsRoutes } from "./contactChannels.routes";

export const adminRoutes = new Hono()
  .route("/auth", adminAuthRoutes)
  .route("/portfolio", adminPortfolioRoutes)
  .route("/professions", adminProfessionsRoutes)
  .route("/contact", adminContactRoutes)
  .route("/research-profile", adminResearchProfileRoutes)
  .route("/research-links", adminResearchProfileLinksRoutes)
  .route("/education-stages", adminEducationStagesRoutes)
  .route("/publications", adminPublicationsRoutes)
  .route("/contact-channels", adminContactChannelsRoutes);
