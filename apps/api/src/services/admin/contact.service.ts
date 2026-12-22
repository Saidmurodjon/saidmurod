import { desc, eq } from "drizzle-orm";
import { getDb } from "../../db/client";
import { contactMessages } from "../../db/schema";
import { sendContactReply } from "../../utils/email";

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

// Emails the reply to the original sender, then records it. In this order, so a
// failed email is never shown as answered. Shared by the admin panel and the
// Claude connector. Null when the message doesn't exist.
export async function replyToMessage(id: number, replyText: string) {
  const original = await getContactMessageById(id);
  if (!original) return null;
  await sendContactReply(original.email, original.message, replyText);
  return markMessageReplied(id, replyText);
}
