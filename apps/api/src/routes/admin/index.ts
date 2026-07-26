import { Hono } from "hono";
import { adminAuthRoutes } from "./auth.routes";
import { adminPortfolioRoutes } from "./portfolio.routes";
import { adminProfessionsRoutes } from "./professions.routes";
import { adminContactRoutes } from "./contact.routes";

export const adminRoutes = new Hono()
  .route("/auth", adminAuthRoutes)
  .route("/portfolio", adminPortfolioRoutes)
  .route("/professions", adminProfessionsRoutes)
  .route("/contact", adminContactRoutes);
