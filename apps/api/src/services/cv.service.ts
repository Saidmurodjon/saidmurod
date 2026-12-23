// The owner's CV: one PDF, uploaded from the admin panel. It lives in the R2
// bucket under "cv/", so the file itself is the only record of whether a CV
// exists and no database row can disagree with it.
import { env } from "cloudflare:workers";
import type { CvInfo } from "@saidmurod/shared";

const CV_PREFIX = "cv/";

const toInfo = (object: R2Object): CvInfo => ({
  size: object.size,
  uploadedAt: object.uploaded.toISOString(),
});

// Newest first. More than one only if deleting an old file failed.
async function listCvFiles(): Promise<R2Object[]> {
  const { objects } = await env.BLOG_IMAGES.list({ prefix: CV_PREFIX });
  return objects.sort((a, b) => b.uploaded.getTime() - a.uploaded.getTime());
}

export async function getCvInfo(): Promise<CvInfo | null> {
  const [current] = await listCvFiles();
  return current ? toInfo(current) : null;
}

export async function getCvFile() {
  const [current] = await listCvFiles();
  return current ? env.BLOG_IMAGES.get(current.key) : null;
}

// The name is random because the bucket is also served publicly (blog images):
// under a fixed name anybody could open the CV there without asking. Null when
// the content isn't a PDF: the browser's file type comes from the name alone,
// so a renamed file would otherwise be published as a broken CV.
export async function saveCv(file: File): Promise<CvInfo | null> {
  const bytes = await file.arrayBuffer();
  if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") return null;
  const previous = await listCvFiles();
  const saved = await env.BLOG_IMAGES.put(`${CV_PREFIX}${crypto.randomUUID()}.pdf`, bytes, {
    httpMetadata: { contentType: "application/pdf", cacheControl: "private, no-store" },
  });
  // Only now, so a failed upload leaves the current CV in place.
  if (previous.length > 0) await env.BLOG_IMAGES.delete(previous.map((object) => object.key));
  return toInfo(saved);
}

export async function deleteCv(): Promise<void> {
  const files = await listCvFiles();
  if (files.length > 0) await env.BLOG_IMAGES.delete(files.map((object) => object.key));
}
