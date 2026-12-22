// The owner's CV: one PDF, uploaded from the admin panel. It lives in the R2
// bucket under a fixed key, so the file itself is the only record of whether a
// CV exists and no database row can disagree with it.
import { env } from "cloudflare:workers";
import type { CvInfo } from "@saidmurod/shared";

const CV_KEY = "cv/cv.pdf";

const toInfo = (object: R2Object): CvInfo => ({
  size: object.size,
  uploadedAt: object.uploaded.toISOString(),
});

export async function getCvInfo(): Promise<CvInfo | null> {
  const object = await env.BLOG_IMAGES.head(CV_KEY);
  return object && toInfo(object);
}

export async function getCvFile() {
  return env.BLOG_IMAGES.get(CV_KEY);
}

// Null when the content isn't a PDF: the browser's file type comes from the
// name alone, so a renamed file would otherwise be published as a broken CV.
export async function saveCv(file: File): Promise<CvInfo | null> {
  const bytes = await file.arrayBuffer();
  if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") return null;
  return toInfo(await env.BLOG_IMAGES.put(CV_KEY, bytes, { httpMetadata: { contentType: "application/pdf" } }));
}

export async function deleteCv(): Promise<void> {
  await env.BLOG_IMAGES.delete(CV_KEY);
}
