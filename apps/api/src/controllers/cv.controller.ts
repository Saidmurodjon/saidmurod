import type { Context } from "hono";
import { getCookie, setCookie } from "hono/cookie";
import { HTTPException } from "hono/http-exception";
import { env } from "../config/env";
import { getCvFile, getCvInfo } from "../services/cv.service";
import { CV_LINK_DAYS, getCvAccess, openCvLink } from "../services/cvLink.service";
import { randomToken } from "../utils/token";

// Marks a browser that opened a CV link, so the link can't be passed around freely.
const DEVICE_COOKIE = "saidmurod_cv";

// `data: null` rather than a 404: not having uploaded a CV yet is a normal state.
export async function showCv(c: Context) {
  return c.json({ data: await getCvInfo() });
}

export async function openCv(c: Context) {
  const { access: token } = c.req.valid("json" as never) as { access: string };
  const device = getCookie(c, DEVICE_COOKIE) ?? randomToken();
  const result = await openCvLink(token, device);
  if (result === "view" || result === "download") {
    setCookie(c, DEVICE_COOKIE, device, {
      httpOnly: true,
      secure: env.isProduction,
      sameSite: "Lax",
      path: "/api/cv",
      maxAge: CV_LINK_DAYS * 24 * 60 * 60,
    });
  }
  return c.json({ data: result }, 200, { "Cache-Control": "no-store" });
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
  const { access: token, download } = c.req.valid("query" as never) as { access: string; download?: "1" };
  const access = await getCvAccess(token, getCookie(c, DEVICE_COOKIE) ?? "");
  if (!access || (download && access !== "download")) {
    throw new HTTPException(403, { message: "The CV is available on request" });
  }
  return cvFileResponse(c, Boolean(download));
}
