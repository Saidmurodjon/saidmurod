import { Hono } from "hono";
import { listProfessions, getProfessionBySlug } from "../controllers/professions.controller";

export const professionsRoutes = new Hono().get("/", listProfessions).get("/:slug", getProfessionBySlug);
