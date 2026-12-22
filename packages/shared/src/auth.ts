// Visitor-account contract shared by the API and the web app, so the sign-in
// pages and /api/auth/* cannot drift apart. Visitors are unrelated to the
// admin login, which has its own table and cookie.

export type AuthLocale = "uz" | "en" | "ru";

export type OAuthProvider = "google" | "github";
export type AuthMethod = OAuthProvider | "telegram" | "password";

export interface AuthUser {
  id: string;
  name: string;
  // Null for people who only ever signed in with Telegram, which gives no email.
  email: string | null;
  emailVerified: boolean;
  picture: string | null;
  providers: AuthMethod[];
  // ISO 8601
  createdAt: string;
}

// Which buttons the sign-in page may show; `telegram` is the bot's username.
export interface AuthProviders {
  google: boolean;
  github: boolean;
  telegram: string | null;
}

// Sent as `error.message`. Stable codes rather than sentences, because the web
// app translates them into the visitor's language.
export type AuthErrorCode =
  | "bad_request"
  | "bad_credentials"
  | "email_taken"
  | "weak_password"
  | "too_many"
  | "bad_token"
  | "blocked"
  | "expired"
  | "not_configured"
  | "unauthorized";

export interface TelegramLoginStart {
  nonce: string;
  // Four digits shown both on the site and in the bot, so people can compare.
  code: string;
  url: string;
  ttlSec: number;
}

export type TelegramLoginPoll = { status: "pending" } | { status: "ok"; user: AuthUser };

// A visitor account as the admin panel lists it.
export interface AdminUserRecord extends AuthUser {
  blocked: boolean;
}
