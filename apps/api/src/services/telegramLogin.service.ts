// Signing in to the site through the Telegram bot: the site opens
// t.me/<bot>?start=login_<nonce>, the bot asks for confirmation, and the site
// polls until it gets one. No phone number is asked for; the Telegram id is enough.
import { and, eq, gt, isNotNull, isNull, lte, or } from "drizzle-orm";
import type { TelegramLoginStart } from "@saidmurod/shared";
import { getDb } from "../db/client";
import { telegramLogins } from "../db/schema";
import { BOT_TEXT, telegramLocale, telegramLoginCode, type BotCall } from "../utils/telegramBot";
import { randomToken, sha256 } from "../utils/token";
import { loginWithExternalAccount } from "./identity.service";

const TTL_SECONDS = 10 * 60;

export interface TelegramUser {
  id: number;
  first_name?: string;
  last_name?: string;
  language_code?: string;
}

export interface TelegramMessage {
  from?: TelegramUser;
  chat: { id: number; type: string };
  text?: string;
}

export interface TelegramCallback {
  id: string;
  from: TelegramUser;
  data?: string;
  message?: { message_id: number; chat: { id: number } };
}

const oldestValid = () => new Date(Date.now() - TTL_SECONDS * 1000);

// The nonce itself goes only to the browser and into the bot link; the row and
// everything sent through the bot use its hash.
export async function startTelegramLogin(
  botUsername: string,
  origin: { device: string | null; place: string | null },
): Promise<TelegramLoginStart> {
  const nonce = randomToken(24);
  const nonceHash = await sha256(nonce);
  const db = getDb();
  await db.batch([
    db.delete(telegramLogins).where(lte(telegramLogins.createdAt, oldestValid())),
    db.insert(telegramLogins).values({ nonceHash, ...origin }),
  ]);
  return {
    nonce,
    code: telegramLoginCode(nonceHash),
    url: `https://t.me/${botUsername}?start=login_${nonce}`,
    ttlSec: TTL_SECONDS,
  };
}

export type TelegramPollResult = { status: "pending" | "expired" | "blocked" } | { status: "ok"; userId: string };

// A confirmed row is deleted as it is read, so one confirmation can only ever
// produce one session.
export async function pollTelegramLogin(nonce: string): Promise<TelegramPollResult> {
  const db = getDb();
  const isThisLogin = and(
    eq(telegramLogins.nonceHash, await sha256(nonce)),
    gt(telegramLogins.createdAt, oldestValid()),
  );
  const confirmed = await db
    .delete(telegramLogins)
    .where(and(isThisLogin, isNotNull(telegramLogins.confirmedAt)))
    .returning();
  const login = confirmed[0];
  if (!login?.claimedBy) {
    const waiting = await db.select({ hash: telegramLogins.nonceHash }).from(telegramLogins).where(isThisLogin);
    return { status: waiting.length > 0 ? "pending" : "expired" };
  }
  const result = await loginWithExternalAccount({
    provider: "telegram",
    subject: login.claimedBy,
    email: null,
    name: login.claimedName || "Telegram",
    picture: null,
  });
  return result.blocked ? { status: "blocked" } : { status: "ok", userId: result.userId };
}

// Handles "/start login_<nonce>". The first Telegram account to open the link
// claims it; anyone opening the same link later is told it has expired.
export async function handleTelegramMessage(message: TelegramMessage, bot: BotCall): Promise<void> {
  const { from, chat } = message;
  if (!from || chat.type !== "private") return;
  const locale = telegramLocale(from.language_code);

  const nonce = /^\/start login_([A-Za-z0-9_-]{16,64})$/.exec((message.text ?? "").trim())?.[1];
  if (!nonce) {
    await bot("sendMessage", { chat_id: chat.id, text: BOT_TEXT.hello[locale] });
    return;
  }

  const telegramId = String(from.id);
  const claimed = await getDb()
    .update(telegramLogins)
    .set({
      claimedBy: telegramId,
      claimedName: [from.first_name, from.last_name].filter(Boolean).join(" ").trim().slice(0, 80) || null,
    })
    .where(
      and(
        eq(telegramLogins.nonceHash, await sha256(nonce)),
        gt(telegramLogins.createdAt, oldestValid()),
        isNull(telegramLogins.confirmedAt),
        or(isNull(telegramLogins.claimedBy), eq(telegramLogins.claimedBy, telegramId)),
      ),
    )
    .returning();
  const login = claimed[0];
  if (!login) {
    await bot("sendMessage", { chat_id: chat.id, text: BOT_TEXT.expired[locale] });
    return;
  }

  // Function replacers, so a "$&" in a header-derived label is plain text.
  const where = [login.device, login.place].filter(Boolean).join(" · ") || "Web";
  await bot("sendMessage", {
    chat_id: chat.id,
    text: BOT_TEXT.confirm[locale]
      .replace("{where}", () => where)
      .replace("{code}", telegramLoginCode(login.nonceHash)),
    reply_markup: {
      inline_keyboard: [[{ text: BOT_TEXT.confirmButton[locale], callback_data: `ok:${login.nonceHash}` }]],
    },
  });
}

// Handles the confirm button. It only works for the account that claimed the
// link, so a forwarded message can't be used to confirm someone else's sign-in.
export async function handleTelegramCallback(callback: TelegramCallback, bot: BotCall): Promise<void> {
  const locale = telegramLocale(callback.from.language_code);
  const nonceHash = /^ok:([A-Za-z0-9_-]{43})$/.exec(callback.data ?? "")?.[1];
  const confirmed = nonceHash
    ? await getDb()
        .update(telegramLogins)
        .set({ confirmedAt: new Date() })
        .where(
          and(
            eq(telegramLogins.nonceHash, nonceHash),
            eq(telegramLogins.claimedBy, String(callback.from.id)),
            isNull(telegramLogins.confirmedAt),
            gt(telegramLogins.createdAt, oldestValid()),
          ),
        )
        .returning({ hash: telegramLogins.nonceHash })
    : [];

  await bot("answerCallbackQuery", { callback_query_id: callback.id });
  if (callback.message) {
    await bot("editMessageText", {
      chat_id: callback.message.chat.id,
      message_id: callback.message.message_id,
      text: confirmed.length > 0 ? BOT_TEXT.confirmed[locale] : BOT_TEXT.expired[locale],
    });
  }
}
