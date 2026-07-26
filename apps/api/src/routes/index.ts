import { Hono } from "hono";
import { portfolioRoutes } from "./portfolio.routes";
import { contactRoutes } from "./contact.routes";
import { publicationsRoutes } from "./publications.routes";
import { adminRoutes } from "./admin";

export const routes = new Hono()
  .get("/health", (c) => c.json({ data: { status: "ok" } }))
  .route("/portfolio", portfolioRoutes)
  .route("/contact", contactRoutes)
  .route("/publications", publicationsRoutes)
  .route("/admin", adminRoutes);
