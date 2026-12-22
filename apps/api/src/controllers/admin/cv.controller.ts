// Upload and removal of the CV shown on the public /cv page.
import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import { deleteCv, saveCv } from "../../services/cv.service";

export async function putCv(c: Context) {
  const { file } = c.req.valid("form" as never) as { file: File };
  const info = await saveCv(file);
  if (!info) throw new HTTPException(400, { message: "This file is not a PDF" });
  return c.json({ data: info });
}

export async function removeCv(c: Context) {
  await deleteCv();
  return c.json({ data: { ok: true } });
}
