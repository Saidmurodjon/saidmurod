import { Hono } from "hono";
import { getPublicResearchProfile } from "../controllers/researchProfile.controller";

export const researchProfileRoutes = new Hono().get("/", getPublicResearchProfile);
