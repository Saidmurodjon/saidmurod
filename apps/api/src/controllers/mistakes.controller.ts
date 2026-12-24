// Public side of mistake reports.
import type { Context } from "hono";
import type { MistakeReport } from "@saidmurod/shared";
import { createMistakeReport } from "../services/mistakes.service";

// No email is sent: the daily mail quota is kept for sign-in and contact mail,
// and new reports are counted on the admin dashboard.
export async function submitMistakeReport(c: Context) {
  await createMistakeReport(c.req.valid("json" as never) as MistakeReport);
  return c.json({ data: { received: true } }, 201);
}
