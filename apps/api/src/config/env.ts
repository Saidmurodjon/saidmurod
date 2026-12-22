export const env = {
  jwtSecret: process.env.JWT_SECRET ?? "",
  resendApiKey: process.env.RESEND_API_KEY ?? "",
  contactNotifyEmail: process.env.CONTACT_NOTIFY_EMAIL ?? "info@saidmurod.com",
  webBaseUrl: process.env.WEB_BASE_URL ?? "http://localhost:5173",
  // Own public address, used for OAuth redirect URIs and mail links. Config, not
  // the request's Host header, so a forged header can't redirect sign-in codes.
  apiBaseUrl: process.env.API_BASE_URL ?? "http://localhost:8787",
  // Key Claude sends to /mcp; empty means the connector is off.
  mcpToken: process.env.MCP_TOKEN ?? "",
  // Visitor sign-in providers. A provider with a missing value is simply off.
  googleClientId: process.env.GOOGLE_CLIENT_ID ?? "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
  // The Google account that may open the admin panel; empty means none.
  adminGoogleEmail: process.env.ADMIN_GOOGLE_EMAIL ?? "",
  githubClientId: process.env.GITHUB_CLIENT_ID ?? "",
  githubClientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN ?? "",
  telegramBotUsername: process.env.TELEGRAM_BOT_USERNAME ?? "",
  telegramWebhookSecret: process.env.TELEGRAM_WEBHOOK_SECRET ?? "",
  // Whose papers the publications sync pulls (public id, see wrangler.toml).
  orcidId: process.env.ORCID_ID ?? "",
  isProduction: process.env.NODE_ENV === "production",
};
