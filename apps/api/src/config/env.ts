export const env = {
  databaseUrl: process.env.DATABASE_URL ?? "",
  jwtSecret: process.env.JWT_SECRET ?? "",
  resendApiKey: process.env.RESEND_API_KEY ?? "",
  contactNotifyEmail: process.env.CONTACT_NOTIFY_EMAIL ?? "info@saidmurod.com",
  webBaseUrl: process.env.WEB_BASE_URL ?? "http://localhost:5173",
  isProduction: process.env.NODE_ENV === "production",
};
