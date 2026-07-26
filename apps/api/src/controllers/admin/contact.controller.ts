import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import { getAllContactMessages, getContactMessageById, markMessageReplied } from "../../services/admin/contact.service";
import { sendContactReply } from "../../utils/email";

export async function listContactMessages(c: Context) {
  const items = await getAllContactMessages();
  return c.json({ data: items });
}

export async function replyToContactMessage(c: Context) {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) {
    throw new HTTPException(400, { message: "Invalid id" });
  }
  const { message: replyText } = c.req.valid("json" as never) as { message: string };

  const original = await getContactMessageById(id);
  if (!original) {
    throw new HTTPException(404, { message: "Message not found" });
  }

  await sendContactReply(original.email, original.message, replyText);
  const updated = await markMessageReplied(id, replyText);

  return c.json({ data: updated });
}
