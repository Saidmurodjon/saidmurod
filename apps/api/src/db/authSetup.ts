// Puts the visitor sign-in keys where the Worker reads them:
//   bun run auth:setup google|github|telegram            -> production secrets
//   bun run auth:setup google|github --local             -> .dev.vars
//   bun run auth:setup google|github --both              -> both, typed once
// Typed input is hidden and only ever sent to the provider that issued the key
// and to Cloudflare, so a key never lands in the repo, shell history or a chat.
// Each key is tried against its provider first: a mistyped one would otherwise
// only show up as a failed sign-in on the live site.
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const API_DIR = fileURLToPath(new URL("../..", import.meta.url));
const DEV_VARS = `${API_DIR}/.dev.vars`;
const PROD_API = "https://api.saidmurod.com";
const LOCAL_API = "http://localhost:8787";

type Secrets = Record<string, string>;

// readline echoes through its output stream, so a stream that drops everything
// keeps the typed key off the screen.
async function askHidden(label: string): Promise<string> {
  process.stdout.write(`${label} (yozganingiz ko'rinmaydi): `);
  const silent = new Writable({ write: (_chunk, _encoding, done) => done() });
  const reader = createInterface({ input: process.stdin, output: silent, terminal: true });
  const value = await new Promise<string>((resolve) => reader.question("", resolve));
  reader.close();
  process.stdout.write("\n");
  if (!/^[\x21-\x7e]+$/.test(value.trim())) throw new Error(`${label} bo'sh yoki noto'g'ri belgi bor.`);
  return value.trim();
}

const oauthReply = z.object({ error: z.string().optional() });

// Exchanging a made-up code tells good keys from bad ones without a browser:
// the provider checks the client first and the code second.
async function checkOAuthKeys(url: string, id: string, secret: string, redirectUri: string, goodError: string) {
  const res = await fetch(url, {
    method: "POST",
    headers: { accept: "application/json" },
    body: new URLSearchParams({
      client_id: id,
      client_secret: secret,
      code: "setup-check",
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });
  const reply = oauthReply.safeParse(await res.json().catch(() => null));
  const error = reply.success ? reply.data.error : undefined;
  if (error !== goodError) throw new Error(`Kalit yoki qaytish manzili qabul qilinmadi (${error ?? res.status}).`);
}

async function readGoogleKeys(apiBase: string): Promise<Secrets> {
  const id = await askHidden("Google Client ID");
  const secret = await askHidden("Google Client secret");
  await checkOAuthKeys("https://oauth2.googleapis.com/token", id, secret, `${apiBase}/api/auth/google/callback`, "invalid_grant");
  return { GOOGLE_CLIENT_ID: id, GOOGLE_CLIENT_SECRET: secret };
}

async function readGithubKeys(apiBase: string): Promise<Secrets> {
  const id = await askHidden("GitHub Client ID");
  const secret = await askHidden("GitHub Client secret");
  await checkOAuthKeys(
    "https://github.com/login/oauth/access_token",
    id,
    secret,
    `${apiBase}/api/auth/github/callback`,
    "bad_verification_code",
  );
  return { GITHUB_CLIENT_ID: id, GITHUB_CLIENT_SECRET: secret };
}

const telegramReply = z.object({
  ok: z.boolean(),
  description: z.string().optional(),
  result: z.unknown().optional(),
});
const botInfo = z.object({ username: z.string() });

// The URL holds the bot token, so a network error is replaced, not passed on.
async function callTelegram(token: string, method: string, body: Record<string, unknown> = {}) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => {
    throw new Error("Telegram'ga ulanib bo'lmadi.");
  });
  return telegramReply.parse(await res.json());
}

async function readTelegramKeys(): Promise<Secrets> {
  const token = await askHidden("Telegram bot tokeni");
  const me = await callTelegram(token, "getMe");
  if (!me.ok) throw new Error("Telegram bu tokenni qabul qilmadi.");
  const webhookSecret = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url");
  return {
    TELEGRAM_BOT_TOKEN: token,
    TELEGRAM_BOT_USERNAME: botInfo.parse(me.result).username,
    TELEGRAM_WEBHOOK_SECRET: webhookSecret,
  };
}

// Telegram resolves the address right away, so this only works once the API is
// live on its domain. Until then the command has to be run again after deploy.
async function connectWebhook(secrets: Secrets) {
  const healthy = await fetch(`${PROD_API}/api/health`).then((res) => res.ok, () => false);
  const reply = healthy
    ? await callTelegram(secrets.TELEGRAM_BOT_TOKEN ?? "", "setWebhook", {
        url: `${PROD_API}/api/telegram/webhook`,
        secret_token: secrets.TELEGRAM_WEBHOOK_SECRET,
        allowed_updates: ["message", "callback_query"],
      })
    : { ok: false, description: `${PROD_API} hali ishlamayapti` };
  if (reply.ok) console.log("Bot saytga ulandi.");
  else console.log(`Bot hali ulanmadi: ${reply.description}. Sayt yangilangach shu buyruqni qayta bering.`);
}

// `versions secret` adds the keys to a new version without deploying it; the next
// deploy picks them up. Plain `secret bulk` is refused (code 10215) whenever a
// branch build is newer than the live version. The values go through stdin:
// arguments are visible in `ps`.
async function saveToProduction(secrets: Secrets) {
  const upload = Bun.spawn(["bunx", "wrangler", "versions", "secret", "bulk"], {
    cwd: API_DIR,
    stdin: new Blob([JSON.stringify(secrets)]),
    stdout: "inherit",
    stderr: "inherit",
  });
  if ((await upload.exited) !== 0) throw new Error("Cloudflare'ga yuklanmadi, yuqoridagi xatoga qarang.");
}

function saveToDevVars(secrets: Secrets) {
  const current = existsSync(DEV_VARS) ? readFileSync(DEV_VARS, "utf8").split("\n") : [];
  const kept = current.filter((line) => line.trim() && !((line.split("=")[0] ?? "").trim() in secrets));
  const added = Object.entries(secrets).map(([name, value]) => `${name}=${value}`);
  writeFileSync(DEV_VARS, `${[...kept, ...added].join("\n")}\n`, { mode: 0o600 });
  chmodSync(DEV_VARS, 0o600);
}

async function main() {
  const [provider, flag] = process.argv.slice(2);
  const local = flag === "--local" || flag === "--both";
  const production = flag !== "--local";
  if (!process.stdin.isTTY) throw new Error("Buni oddiy Terminal oynasida ishga tushiring.");

  let secrets: Secrets;
  if (provider === "google") secrets = await readGoogleKeys(production ? PROD_API : LOCAL_API);
  else if (provider === "github") secrets = await readGithubKeys(production ? PROD_API : LOCAL_API);
  // Telegram can't reach localhost, so a local bot would never answer.
  else if (provider === "telegram" && !local) secrets = await readTelegramKeys();
  else throw new Error("Ishlatish: bun run auth:setup google|github|telegram [--local yoki --both, telegramdan tashqari]");

  if (local) saveToDevVars(secrets);
  if (production) await saveToProduction(secrets);
  console.log(`Saqlandi: ${Object.keys(secrets).join(", ")}`);
  if (provider === "telegram") await connectWebhook(secrets);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Noma'lum xato");
  process.exit(1);
});
