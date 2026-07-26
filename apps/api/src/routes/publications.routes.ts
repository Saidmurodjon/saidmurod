import { Hono } from "hono";
import { listPublications } from "../controllers/publications.controller";

export const publicationsRoutes = new Hono().get("/", listPublications);
