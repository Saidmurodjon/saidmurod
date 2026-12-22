// Random tokens and their hashes for visitor sessions, mail links and OAuth
// state. Web Crypto only, so it runs the same on Workers and in Bun tests.

function toBase64Url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

// 32 bytes by default: far beyond guessing, so tokens need no signature and
// their plain SHA-256 is safe to store.
export function randomToken(bytes = 32): string {
  return toBase64Url(crypto.getRandomValues(new Uint8Array(bytes)));
}

// Base64url rather than hex: 43 characters, short enough to fit Telegram's
// 64-byte limit on button data.
export async function sha256(value: string): Promise<string> {
  return toBase64Url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))));
}
