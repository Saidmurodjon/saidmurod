// Admin side of mistake reports.
import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import { getMistakeReports, setMistakeResolved } from "../../services/mistakes.service";

export async function listMistakeReports(c: Context) {
  return c.json({ data: await getMistakeReports() });
}

export async function updateMistakeReport(c: Context) {
  const { id } = c.req.valid("param" as never) as { id: number };
  const { resolved } = c.req.valid("json" as never) as { resolved: boolean };
  const updated = await setMistakeResolved(id, resolved);
  if (!updated) throw new HTTPException(404, { message: "Report not found" });
  return c.json({ data: updated });
}
