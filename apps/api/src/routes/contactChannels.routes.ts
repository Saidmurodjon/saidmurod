import { Hono } from "hono";
import { listContactChannels } from "../controllers/contactChannels.controller";

export const contactChannelsRoutes = new Hono().get("/", listContactChannels);
