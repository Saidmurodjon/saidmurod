// Telegram Bot API calls and the bot's wording for site sign-in.
// https://core.telegram.org/bots/api
import type { AuthLocale } from "@saidmurod/shared";

export type BotCall = (method: string, body: Record<string, unknown>) => Promise<void>;

// Failures are logged, never thrown: Telegram re-delivers an update that didn't
// get a 200, and retrying a half-handled sign-in would only confuse people.
// The URL contains the bot token, so neither it nor the raw error is logged.
export function createBotCall(token: string): BotCall {
  return async (method, body) => {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) console.error("Telegram call failed:", method, res.status);
    } catch {
      console.error("Telegram call failed:", method, "network error");
    }
  };
}

// Four digits shown on both the site and in the bot. Someone tricked into
// opening another person's sign-in link sees a code that doesn't match their
// own screen. Derived from the nonce hash, so it needs no storage.
export function telegramLoginCode(nonceHash: string): string {
  let n = 0;
  for (const ch of nonceHash.slice(0, 8)) n = (n * 131 + ch.charCodeAt(0)) % 10000;
  return String(n).padStart(4, "0");
}

// The bot follows the Telegram app's language; Uzbek when it is anything else.
export function telegramLocale(languageCode: string | undefined): AuthLocale {
  if (languageCode?.startsWith("ru")) return "ru";
  if (languageCode?.startsWith("en")) return "en";
  return "uz";
}

export const BOT_TEXT = {
  hello: {
    uz: "Salom! Bu bot saidmurod.com saytiga kirish uchun xizmat qiladi.\n\nKirish uchun saytda «Telegram» tugmasini bosing, shunda bu yerga tasdiqlash xabari keladi.",
    ru: "Здравствуйте! Этот бот нужен для входа на сайт saidmurod.com.\n\nЧтобы войти, нажмите на сайте кнопку «Telegram», и сюда придёт запрос на подтверждение.",
    en: "Hello! This bot is used to sign in to saidmurod.com.\n\nTo sign in, press the Telegram button on the site and a confirmation request will appear here.",
  },
  confirm: {
    uz: "saidmurod.com saytiga kirish so'rovi:\n{where}\n\nKod: {code}\nSaytda ham shu kod turgan bo'lsa, tasdiqlang. Kod boshqacha bo'lsa yoki havolani sizga boshqa odam yuborgan bo'lsa, tugmani bosmang.",
    ru: "Запрос на вход на saidmurod.com:\n{where}\n\nКод: {code}\nЕсли на сайте такой же код, подтвердите вход. Если код другой или ссылку вам прислал кто-то ещё, не нажимайте кнопку.",
    en: "Sign-in request for saidmurod.com:\n{where}\n\nCode: {code}\nIf the site shows the same code, confirm. If the code is different, or someone else sent you the link, do not press the button.",
  },
  confirmButton: { uz: "Kirishni tasdiqlash", ru: "Подтвердить вход", en: "Confirm sign-in" },
  confirmed: {
    uz: "Kirish tasdiqlandi. Saytga qayting, u yerda kirish o'zi yakunlanadi.",
    ru: "Вход подтверждён. Вернитесь на сайт, вход завершится сам.",
    en: "Sign-in confirmed. Go back to the site and it will finish on its own.",
  },
  expired: {
    uz: "Bu kirish havolasi eskirgan. Saytda «Telegram» tugmasini qayta bosing.",
    ru: "Эта ссылка для входа устарела. Нажмите кнопку «Telegram» на сайте ещё раз.",
    en: "This sign-in link has expired. Press the Telegram button on the site again.",
  },
} satisfies Record<string, Record<AuthLocale, string>>;
