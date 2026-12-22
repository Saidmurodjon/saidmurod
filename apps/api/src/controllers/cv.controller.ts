import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import { getCvFile, getCvInfo } from "../services/cv.service";

// `data: null` rather than a 404: not having uploaded a CV yet is a normal state.
export async function showCv(c: Context) {
  return c.json({ data: await getCvInfo() });
}

// Served here instead of from the bucket's public address, because that one
// caches PDFs for hours and visitors would keep getting a replaced CV.
export async function sendCvFile(c: Context) {
  const file = await getCvFile();
  if (!file) throw new HTTPException(404, { message: "CV not found" });
  const { download } = c.req.valid("query" as never) as { download?: "1" };
  return c.body(file.body, 200, {
    "Content-Type": "application/pdf",
    "Content-Length": String(file.size),
    "Content-Disposition": `${download ? "attachment" : "inline"}; filename="Saidmurod-Hamdam-CV.pdf"`,
    "Cache-Control": "no-cache",
    "X-Content-Type-Options": "nosniff",
  });
}
