// Telegram sign-in: the site's start/poll calls and the bot's webhook.
import type { Context } from "hono";
import { z } from "zod";
import type { TelegramLoginPoll } from "@saidmurod/shared";
import { env } from "../config/env";
import {
  handleTelegramCallback,
  handleTelegramMessage,
  pollTelegramLogin,
  startTelegramLogin,
} from "../services/telegramLogin.service";
import { authError } from "../utils/authError";
import { describeDevice } from "../utils/device";
import { createBotCall } from "../utils/telegramBot";
import { sha256 } from "../utils/token";
import { readSignedInUser, startUserSession } from "./userSession";

const userSchema = z.object({
  id: z.number(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  language_code: z.string().optional(),
});

// Only the parts of an update that sign-in needs; Telegram sends many more kinds.
const updateSchema = z.object({
  message: z
    .object({
      from: userSchema.optional(),
      chat: z.object({ id: z.number(), type: z.string() }),
      text: z.string().optional(),
    })
    .optional(),
  callback_query: z
    .object({
      id: z.string(),
      from: userSchema,
      data: z.string().optional(),
      message: z.object({ message_id: z.number(), chat: z.object({ id: z.number() }) }).optional(),
    })
    .optional(),
});

// `cf` is added by Cloudflare and missing from the standard Request type.
const placeSchema = z.object({ cf: z.object({ city: z.string().optional(), country: z.string().optional() }) });

function requireTelegram(): void {
  if (!env.telegramBotToken || !env.telegramBotUsername || !env.telegramWebhookSecret) {
    throw authError("not_configured");
  }
}

export async function start(c: Context) {
  requireTelegram();
  const cf = placeSchema.safeParse({ cf: Reflect.get(c.req.raw, "cf") });
  const place = cf.success ? [cf.data.cf.city, cf.data.cf.country].filter(Boolean).join(", ").slice(0, 60) : "";
  const data = await startTelegramLogin(env.telegramBotUsername, {
    device: describeDevice(c.req.header("user-agent")),
    place: place || null,
  });
  return c.json({ data });
}

export async function poll(c: Context) {
  requireTelegram();
  const { nonce } = c.req.valid("json" as never) as { nonce: string };
  const result = await pollTelegramLogin(nonce);
  if (result.status === "expired" || result.status === "blocked") throw authError(result.status);

  let data: TelegramLoginPoll = { status: "pending" };
  if (result.status === "ok") {
    await startUserSession(c, result.userId);
    data = { status: "ok", user: await readSignedInUser(result.userId) };
  }
  return c.json({ data });
}

export async function webhook(c: Context) {
  const secret = c.req.header("x-telegram-bot-api-secret-token") ?? "";
  // Hashes are compared so that timing reveals nothing about the secret itself.
  if (!env.telegramWebhookSecret || (await sha256(secret)) !== (await sha256(env.telegramWebhookSecret))) {
    throw authError("unauthorized");
  }

  // Anything unreadable still gets a 200, or Telegram would keep re-sending it.
  const update = updateSchema.safeParse(await c.req.json().catch(() => null));
  if (update.success && env.telegramBotToken) {
    const bot = createBotCall(env.telegramBotToken);
    if (update.data.callback_query) await handleTelegramCallback(update.data.callback_query, bot);
    else if (update.data.message) await handleTelegramMessage(update.data.message, bot);
  }
  return c.json({ data: { ok: true } });
}
