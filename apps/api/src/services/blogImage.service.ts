// Stores images uploaded from the blog editor in the R2 bucket that already
// serves the old blog's images (img.saidmurod.com), so all post images share one home.
import { env } from "cloudflare:workers";
import { sign, verify } from "hono/jwt";
import { env as config } from "../config/env";

// SVG is excluded on purpose: it can carry scripts and would run on our domain.
export const BLOG_IMAGE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 15_000;
const UPLOAD_LINK_MINUTES = 30;
const UPLOAD_PURPOSE = "blog-image";

// The name is random rather than the uploaded one, so an upload can never
// overwrite an existing image; that also makes the long cache lifetime safe.
async function storeImage(bytes: ArrayBuffer | Uint8Array<ArrayBuffer>, type: string) {
  const key = `posts/${crypto.randomUUID()}.${BLOG_IMAGE_EXTENSIONS[type]}`;
  await env.BLOG_IMAGES.put(key, bytes, {
    httpMetadata: { contentType: type, cacheControl: "public, max-age=31536000, immutable" },
  });
  return { url: `${env.BLOG_IMAGES_PUBLIC_URL}/${key}` };
}

export async function uploadBlogImage(file: File) {
  if (!(file.type in BLOG_IMAGE_EXTENSIONS)) {
    throw new Error(`Unsupported image type: ${file.type}`);
  }
  return storeImage(await file.arrayBuffer(), file.type);
}

// Read from the first bytes, because the type a client or website declares may
// be missing or wrong, and the file is then served from our own domain.
function detectImageType(bytes: Uint8Array): string | null {
  const head = String.fromCharCode(...bytes.subarray(0, 12));
  if (head.startsWith("\xff\xd8\xff")) return "image/jpeg";
  if (head.startsWith("\x89PNG\r\n\x1a\n")) return "image/png";
  if (head.startsWith("GIF87a") || head.startsWith("GIF89a")) return "image/gif";
  if (head.startsWith("RIFF") && head.slice(8) === "WEBP") return "image/webp";
  return null;
}

// Stops at the limit instead of checking the size afterwards: Content-Length can
// be absent, and a huge body would exhaust the Worker's memory.
async function readLimited(body: ReadableStream<Uint8Array>): Promise<Uint8Array<ArrayBuffer> | null> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_IMAGE_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

// Null when the data isn't an allowed image or is over the size limit.
export async function saveImageStream(body: ReadableStream<Uint8Array> | null) {
  const bytes = body && (await readLimited(body));
  const type = bytes && detectImageType(bytes);
  return type ? storeImage(bytes, type) : null;
}

// Copies the image instead of linking to it, so a post keeps its picture when
// the other site moves it or blocks hotlinking.
export async function importImageFromUrl(url: string) {
  const res = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!res.ok) throw new Error(`The image address answered ${res.status}`);
  return saveImageStream(res.body);
}

// A temporary address for sending image files. Claude can't pass a file through
// a tool call, but it can upload one with a plain HTTP request, and this way it
// never needs the connector key itself. Signed with that key, not JWT_SECRET:
// requireAdminAuth accepts anything signed with the latter.
export async function createImageUploadLink() {
  const exp = Math.floor(Date.now() / 1000) + UPLOAD_LINK_MINUTES * 60;
  const token = await sign({ purpose: UPLOAD_PURPOSE, exp }, config.mcpToken, "HS256");
  return { uploadUrl: `${config.apiBaseUrl}/mcp/images/${token}`, expiresInMinutes: UPLOAD_LINK_MINUTES };
}

export async function isImageUploadToken(token: string): Promise<boolean> {
  if (!config.mcpToken) return false;
  try {
    return (await verify(token, config.mcpToken, "HS256")).purpose === UPLOAD_PURPOSE;
  } catch {
    return false;
  }
}
