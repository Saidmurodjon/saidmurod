import { Hono } from "hono";
import { portfolioRoutes } from "./portfolio.routes";
import { professionsRoutes } from "./professions.routes";
import { contactRoutes } from "./contact.routes";
import { mistakesRoutes } from "./mistakes.routes";
import { publicationsRoutes } from "./publications.routes";
import { researchProfileRoutes } from "./researchProfile.routes";
import { researchProfileLinksRoutes } from "./researchProfileLinks.routes";
import { educationStagesRoutes } from "./educationStages.routes";
import { blogRoutes } from "./blog.routes";
import { cvRoutes } from "./cv.routes";
import { authRoutes } from "./auth.routes";
import { telegramRoutes } from "./telegram.routes";
import { adminRoutes } from "./admin";

export const routes = new Hono()
  .get("/health", (c) => c.json({ data: { status: "ok" } }))
  .route("/portfolio", portfolioRoutes)
  .route("/professions", professionsRoutes)
  .route("/contact", contactRoutes)
  .route("/mistakes", mistakesRoutes)
  .route("/publications", publicationsRoutes)
  .route("/research-profile", researchProfileRoutes)
  .route("/research-links", researchProfileLinksRoutes)
  .route("/education-stages", educationStagesRoutes)
  .route("/blog", blogRoutes)
  .route("/cv", cvRoutes)
  .route("/auth", authRoutes)
  .route("/telegram", telegramRoutes)
  .route("/admin", adminRoutes);
