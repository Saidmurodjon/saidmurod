// GitHub sign-in (OAuth web application flow).
// https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps
import { z } from "zod";
import type { OAuthClient, OAuthProfile } from "./googleOAuth";

const tokenSchema = z.object({ access_token: z.string().min(1) });
const userSchema = z.object({
  id: z.number(),
  login: z.string(),
  name: z.string().nullish(),
  avatar_url: z.string().url().startsWith("https://").nullish().catch(null),
});
const emailsSchema = z.array(z.object({ email: z.string(), primary: z.boolean(), verified: z.boolean() }));

export function githubAuthUrl(clientId: string, redirectUri: string, state: string): string {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: "read:user user:email",
    state,
    allow_signup: "true",
  });
  return `https://github.com/login/oauth/authorize?${params}`;
}

// Emails come from /user/emails, not the profile, because only that endpoint
// says which address is verified. No verified address means no sign-in.
export async function fetchGithubProfile(
  code: string,
  client: OAuthClient,
  fetcher: typeof fetch = fetch,
): Promise<OAuthProfile | null> {
  try {
    const tokenRes = await fetcher("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { accept: "application/json", "content-type": "application/json" },
      body: JSON.stringify({
        client_id: client.clientId,
        client_secret: client.clientSecret,
        code,
        redirect_uri: client.redirectUri,
      }),
    });
    const token = tokenSchema.safeParse(await tokenRes.json());
    if (!token.success) return null;

    const headers = {
      authorization: `Bearer ${token.data.access_token}`,
      accept: "application/vnd.github+json",
      "user-agent": "saidmurod.com",
    };
    const user = userSchema.safeParse(await (await fetcher("https://api.github.com/user", { headers })).json());
    const emails = emailsSchema.safeParse(
      await (await fetcher("https://api.github.com/user/emails", { headers })).json(),
    );
    if (!user.success || !emails.success) return null;

    const verified = emails.data.filter((entry) => entry.verified);
    const email = verified.find((entry) => entry.primary) ?? verified[0];
    if (!email) return null;
    return {
      subject: String(user.data.id),
      email: email.email.toLowerCase(),
      name: (user.data.name || user.data.login).slice(0, 80),
      picture: user.data.avatar_url ?? null,
    };
  } catch (err) {
    console.error("GitHub sign-in failed:", err);
    return null;
  }
}
