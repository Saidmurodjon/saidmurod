// The owner's CV: one PDF, uploaded from the admin panel. It lives in a
// private R2 bucket (the image bucket is open to everyone) under a fixed key, so the file itself is the only record of whether a
// CV exists and no database row can disagree with it.
import { env } from "cloudflare:workers";
import type { CvInfo } from "@saidmurod/shared";

const CV_KEY = "cv.pdf";

const toInfo = (object: R2Object): CvInfo => ({
  size: object.size,
  uploadedAt: object.uploaded.toISOString(),
});

export async function getCvInfo(): Promise<CvInfo | null> {
  const object = await env.PRIVATE_FILES.head(CV_KEY);
  return object && toInfo(object);
}

export async function getCvFile() {
  return env.PRIVATE_FILES.get(CV_KEY);
}

// Null when the content isn't a PDF: the browser's file type comes from the
// name alone, so a renamed file would otherwise be published as a broken CV.
export async function saveCv(file: File): Promise<CvInfo | null> {
  const bytes = await file.arrayBuffer();
  if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") return null;
  return toInfo(await env.PRIVATE_FILES.put(CV_KEY, bytes, { httpMetadata: { contentType: "application/pdf" } }));
}

export async function deleteCv(): Promise<void> {
  await env.PRIVATE_FILES.delete(CV_KEY);
}
