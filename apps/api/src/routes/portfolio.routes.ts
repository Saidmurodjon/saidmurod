import { Hono } from "hono";
import { listPortfolioItems } from "../controllers/portfolio.controller";

export const portfolioRoutes = new Hono().get("/", listPortfolioItems);
