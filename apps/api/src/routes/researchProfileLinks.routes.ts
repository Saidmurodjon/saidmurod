import { Hono } from "hono";
import { listProfileLinks } from "../controllers/researchProfileLinks.controller";

export const researchProfileLinksRoutes = new Hono().get("/", listProfileLinks);
