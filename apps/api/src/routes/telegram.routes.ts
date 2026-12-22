import { Hono } from "hono";
import { webhook } from "../controllers/telegram.controller";

// Called by Telegram's servers, not by browsers: it is protected by the secret
// header checked in the controller, which also validates the update.
export const telegramRoutes = new Hono().post("/webhook", webhook);
