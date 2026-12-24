// Google and GitHub sign-in: send the visitor to the provider, then handle the
// return. Every outcome is a redirect back to the site, since these are page
// navigations rather than fetch calls.
import type { Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { z } from "zod";
import type { AuthLocale, OAuthProvider } from "@saidmurod/shared";
import { env } from "../config/env";
import { loginWithExternalAccount } from "../services/identity.service";
import { isAdminGoogleEmail } from "../utils/adminGoogle";
import { fetchGithubProfile, githubAuthUrl } from "../utils/githubOAuth";
import { fetchGoogleProfile, googleAuthUrl, type OAuthClient } from "../utils/googleOAuth";
import { safeNext } from "../utils/redirect";
import { randomToken } from "../utils/token";
import { startAdminSession } from "./admin/adminSession";
import { startUserSession } from "./userSession";

const COOKIE_PATH = "/api/auth";
// One cookie per provider, so starting both in two tabs doesn't break either.
const cookieName = (provider: OAuthProvider) => `saidmurod_oauth_${provider}`;

const flowSchema = z.object({
  state: z.string().min(16),
  verifier: z.string().min(43),
  next: z.string(),
  locale: z.enum(["uz", "en", "ru"]),
});

function getClient(provider: OAuthProvider): OAuthClient | null {
  const [clientId, clientSecret] =
    provider === "google"
      ? [env.googleClientId, env.googleClientSecret]
      : [env.githubClientId, env.githubClientSecret];
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret, redirectUri: `${env.apiBaseUrl}/api/auth/${provider}/callback` };
}

// The sign-in page also opens the admin panel (?next=/admin/...). That target is
// kept, so that after a failure the page still offers the admin sign-in.
function loginErrorUrl(locale: AuthLocale, error: string, next = ""): string {
  const query = new URLSearchParams({ error, ...(next.startsWith("/admin") ? { next } : {}) });
  return `${env.webBaseUrl}/${locale}/login?${query}`;
}

function readFlowCookie(c: Context, provider: OAuthProvider) {
  try {
    const flow = flowSchema.safeParse(JSON.parse(getCookie(c, cookieName(provider)) ?? ""));
    return flow.success ? flow.data : null;
  } catch {
    return null;
  }
}

// `state` ties the provider's answer to this browser: without it, someone could
// finish their own sign-in in another person's browser.
export function startOAuth(provider: OAuthProvider) {
  return async (c: Context) => {
    const { locale, next } = c.req.valid("query" as never) as { locale: AuthLocale; next: string };
    const client = getClient(provider);
    if (!client) return c.redirect(loginErrorUrl(locale, "not_configured"));

    const flow = { state: randomToken(16), verifier: randomToken(), next: safeNext(next, `/${locale}/account`), locale };
    setCookie(c, cookieName(provider), JSON.stringify(flow), {
      httpOnly: true,
      secure: env.isProduction,
      // Lax, not Strict: the return from the provider is a cross-site navigation.
      sameSite: "Lax",
      path: COOKIE_PATH,
      maxAge: 10 * 60,
    });
    return c.redirect(
      provider === "google"
        ? await googleAuthUrl(client.clientId, client.redirectUri, flow.state, flow.verifier)
        : githubAuthUrl(client.clientId, client.redirectUri, flow.state),
    );
  };
}

export function finishOAuth(provider: OAuthProvider) {
  return async (c: Context) => {
    const { code, state } = c.req.valid("query" as never) as { code: string; state: string };
    const flow = readFlowCookie(c, provider);
    deleteCookie(c, cookieName(provider), { path: COOKIE_PATH, secure: env.isProduction });

    // Without the cookie the language is unknown too; English is the site's default.
    if (!flow || flow.state !== state) return c.redirect(loginErrorUrl(flow?.locale ?? "en", "state"));
    const client = getClient(provider);
    if (!client) return c.redirect(loginErrorUrl(flow.locale, "not_configured", flow.next));
    // No code means the visitor pressed "cancel" at the provider.
    if (!code) return c.redirect(loginErrorUrl(flow.locale, provider, flow.next));

    const profile =
      provider === "google"
        ? await fetchGoogleProfile(code, flow.verifier, client)
        : await fetchGithubProfile(code, client);
    if (!profile) return c.redirect(loginErrorUrl(flow.locale, provider, flow.next));

    const result = await loginWithExternalAccount({ provider, ...profile });
    if (result.blocked) return c.redirect(loginErrorUrl(flow.locale, "blocked", flow.next));
    await startUserSession(c, result.userId);

    const isAdmin = isAdminGoogleEmail(provider, profile.email, env.adminGoogleEmail);
    // 0: this admin is named by config and has no row in admin_users.
    if (isAdmin) {
      await startAdminSession(c, 0, profile.email);
      // Signing in from the public page would otherwise leave the owner on the visitor's account page.
      if (flow.next === `/${flow.locale}/account`) return c.redirect(`${env.webBaseUrl}/admin/dashboard`);
    } else if (flow.next.startsWith("/admin")) return c.redirect(loginErrorUrl(flow.locale, "not_admin", flow.next));

    // Checked again although the cookie is ours: cookies can be edited.
    return c.redirect(env.webBaseUrl + safeNext(flow.next, `/${flow.locale}/account`));
  };
}
