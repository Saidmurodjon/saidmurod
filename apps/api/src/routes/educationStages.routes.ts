import { Hono } from "hono";
import { listEducationStages } from "../controllers/educationStages.controller";

export const educationStagesRoutes = new Hono().get("/", listEducationStages);
