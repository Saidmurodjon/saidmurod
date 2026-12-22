// Stores images uploaded from the blog editor in the R2 bucket that already
// serves the old blog's images (img.saidmurod.com), so all post images share one home.
import { env } from "cloudflare:workers";

// SVG is excluded on purpose: it can carry scripts and would run on our domain.
export const BLOG_IMAGE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

// The name is random rather than the uploaded one, so an upload can never
// overwrite an existing image; that also makes the long cache lifetime safe.
export async function uploadBlogImage(file: File) {
  const extension = BLOG_IMAGE_EXTENSIONS[file.type];
  if (!extension) {
    throw new Error(`Unsupported image type: ${file.type}`);
  }
  const key = `posts/${crypto.randomUUID()}.${extension}`;
  await env.BLOG_IMAGES.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type, cacheControl: "public, max-age=31536000, immutable" },
  });
  return { url: `${env.BLOG_IMAGES_PUBLIC_URL}/${key}` };
}
