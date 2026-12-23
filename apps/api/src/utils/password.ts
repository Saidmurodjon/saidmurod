// Password hashing via Web Crypto PBKDF2-SHA256 — chosen over Bun.password
// (argon2id) because Cloudflare Workers has no `Bun` global at runtime, while
// crypto.subtle is available on both Bun and Workers. Iteration count is
// stored alongside each hash so it can be raised later without invalidating
// passwords hashed under the old count.
//
// 100,000 is the most Cloudflare's production runtime accepts: above it,
// deriveBits throws NotSupportedError. `wrangler dev` and Bun have no such cap,
// so a higher value passes every local check and breaks login only once deployed.
// https://github.com/cloudflare/workerd/issues/1346
const ITERATIONS = 100_000;
const SALT_BYTES = 16;
const HASH_BYTES = 32;

// Checked when an email has no account or no password, so that a refusal takes
// the same time either way and doesn't reveal which emails exist. An all-zero
// hash matches no password.
export const UNKNOWN_ACCOUNT_HASH = `pbkdf2$${ITERATIONS}$${"0".repeat(SALT_BYTES * 2)}$${"0".repeat(HASH_BYTES * 2)}`;

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function fromHex(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substring(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

async function deriveBits(plain: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(plain), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations },
    key,
    HASH_BYTES * 8,
  );
  return new Uint8Array(bits);
}

export async function hashPassword(plain: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const derived = await deriveBits(plain, salt, ITERATIONS);
  return `pbkdf2$${ITERATIONS}$${toHex(salt)}$${toHex(derived)}`;
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  const parts = hash.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2") return false;
  const [, iterationsRaw, saltHex, expected] = parts;
  if (!iterationsRaw || !saltHex || !expected) return false;
  const iterations = Number(iterationsRaw);
  // A hash made with more iterations can never be checked in production, so it
  // counts as a wrong password everywhere instead of a 500 only there.
  if (!Number.isInteger(iterations) || iterations < 1 || iterations > ITERATIONS) {
    console.error(`Stored password hash uses ${iterationsRaw} PBKDF2 iterations (max ${ITERATIONS}); reset that password`);
    return false;
  }
  const salt = fromHex(saltHex);
  const derived = toHex(await deriveBits(plain, salt, iterations));

  // Constant-time comparison so a mismatch can't be timed to leak how many
  // leading hex characters were correct.
  if (derived.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < derived.length; i++) {
    diff |= derived.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}
