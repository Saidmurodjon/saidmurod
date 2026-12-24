// Stores the mistakes that visitors report and tracks which ones are fixed.
import { desc, eq } from "drizzle-orm";
import type { MistakeReport } from "@saidmurod/shared";
import { getDb } from "../db/client";
import { mistakeReports } from "../db/schema";

// Empty strings become null, so the admin panel has one way to see "not given".
export async function createMistakeReport(report: MistakeReport) {
  await getDb()
    .insert(mistakeReports)
    .values({
      pagePath: report.pagePath,
      quote: report.quote || null,
      context: report.context || null,
      comment: report.comment || null,
    });
}

export async function getMistakeReports() {
  return getDb().select().from(mistakeReports).orderBy(desc(mistakeReports.createdAt), desc(mistakeReports.id));
}

// Reversible, because "fixed" can be pressed by accident. Null when there is no such report.
export async function setMistakeResolved(id: number, resolved: boolean) {
  const [updated] = await getDb()
    .update(mistakeReports)
    .set({ resolvedAt: resolved ? new Date() : null })
    .where(eq(mistakeReports.id, id))
    .returning();
  return updated ?? null;
}
