import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import type { CvStatus } from "@saidmurod/shared";
import { getCvFile, getCvInfo } from "../services/cv.service";
import { readCvToken } from "../utils/cvToken";

// `data: null` rather than a 404: not having uploaded a CV yet is a normal state.
export async function showCv(c: Context) {
  const { access: token } = c.req.valid("query" as never) as { access?: string };
  const info = await getCvInfo();
  const data: CvStatus | null = info && { ...info, access: await readCvToken(token) };
  return c.json({ data }, 200, { "Cache-Control": "no-store" });
}

// Shared with the admin panel, which has its own route and check.
export async function cvFileResponse(c: Context, download: boolean) {
  const file = await getCvFile();
  if (!file) throw new HTTPException(404, { message: "CV not found" });
  return c.body(file.body, 200, {
    "Content-Type": "application/pdf",
    "Content-Length": String(file.size),
    "Content-Disposition": `${download ? "attachment" : "inline"}; filename="Saidmurod-Hamdam-CV.pdf"`,
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex",
  });
}

// "view" only refuses the download itself: whoever can see the pages can still
// save them, which no website can prevent.
export async function sendCvFile(c: Context) {
  const { access: token, download } = c.req.valid("query" as never) as { access?: string; download?: "1" };
  const access = await readCvToken(token);
  if (!access || (download && access !== "download")) {
    throw new HTTPException(403, { message: "The CV is available on request" });
  }
  return cvFileResponse(c, Boolean(download));
}
