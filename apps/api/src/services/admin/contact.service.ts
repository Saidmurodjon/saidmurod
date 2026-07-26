import { desc, eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { contactMessages } from "../../db/schema";

export async function getAllContactMessages() {
  return getDb().select().from(contactMessages).orderBy(desc(contactMessages.createdAt));
}

export async function getContactMessageById(id: number) {
  const rows = await getDb().select().from(contactMessages).where(eq(contactMessages.id, id));
  return rows[0] ?? null;
}

export async function markMessageReplied(id: number, replyText: string) {
  const [updated] = await getDb()
    .update(contactMessages)
    .set({ isRead: true, replyText, repliedAt: new Date() })
    .where(eq(contactMessages.id, id))
    .returning();
  return updated ?? null;
}
