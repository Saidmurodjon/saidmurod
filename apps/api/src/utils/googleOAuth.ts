// Google sign-in: authorization code flow with PKCE (RFC 7636).
// https://developers.google.com/identity/openid-connect/openid-connect
import { z } from "zod";
import { sha256 } from "./token";

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";

export interface OAuthClient {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export interface OAuthProfile {
  subject: string;
  // Always an address the provider has verified; linking accounts relies on it.
  email: string;
  name: string;
  picture: string | null;
}

// `email_verified: true` is required, not optional: accounts are linked by
// email, so an unverified address would let someone take over another account.
const claimsSchema = z.object({
  iss: z.enum(["accounts.google.com", "https://accounts.google.com"]),
  aud: z.string(),
  exp: z.number(),
  sub: z.string().min(1),
  email: z.string().email(),
  email_verified: z.literal(true),
  name: z.string().optional(),
  picture: z.string().url().startsWith("https://").optional().catch(undefined),
});

export async function googleAuthUrl(
  clientId: string,
  redirectUri: string,
  state: string,
  verifier: string,
): Promise<string> {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    code_challenge: await sha256(verifier),
    code_challenge_method: "S256",
    prompt: "select_account",
  });
  return `${AUTH_URL}?${params}`;
}

// The signature isn't checked because the token comes straight from Google over
// TLS, which OIDC Core 3.1.3.7 (6) allows; issuer, audience and expiry still are.
export function readGoogleIdToken(idToken: string, clientId: string): OAuthProfile | null {
  const payload = idToken.split(".")[1];
  if (!payload) return null;
  let json: unknown;
  try {
    const bytes = Uint8Array.from(atob(payload.replace(/-/g, "+").replace(/_/g, "/")), (ch) => ch.charCodeAt(0));
    json = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
  const claims = claimsSchema.safeParse(json);
  if (!claims.success || claims.data.aud !== clientId || claims.data.exp * 1000 < Date.now()) return null;
  const { sub, email, name, picture } = claims.data;
  return { subject: sub, email: email.toLowerCase(), name: (name || email).slice(0, 80), picture: picture ?? null };
}

// Null on any failure: the visitor only needs to know that Google didn't work.
export async function fetchGoogleProfile(
  code: string,
  verifier: string,
  client: OAuthClient,
  fetcher: typeof fetch = fetch,
): Promise<OAuthProfile | null> {
  try {
    const res = await fetcher(TOKEN_URL, {
      method: "POST",
      body: new URLSearchParams({
        code,
        code_verifier: verifier,
        client_id: client.clientId,
        client_secret: client.clientSecret,
        redirect_uri: client.redirectUri,
        grant_type: "authorization_code",
      }),
    });
    if (!res.ok) {
      console.error("Google token exchange failed:", res.status);
      return null;
    }
    const body = z.object({ id_token: z.string() }).safeParse(await res.json());
    return body.success ? readGoogleIdToken(body.data.id_token, client.clientId) : null;
  } catch (err) {
    console.error("Google sign-in failed:", err);
    return null;
  }
}
