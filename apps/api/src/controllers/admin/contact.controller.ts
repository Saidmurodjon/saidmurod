import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import { getAllContactMessages, replyToMessage, sendCvLink } from "../../services/admin/contact.service";

export async function listContactMessages(c: Context) {
  const items = await getAllContactMessages();
  return c.json({ data: items });
}

function readId(c: Context) {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) {
    throw new HTTPException(400, { message: "Invalid id" });
  }
  return id;
}

export async function replyToContactMessage(c: Context) {
  const id = readId(c);
  const { message: replyText } = c.req.valid("json" as never) as { message: string };

  const updated = await replyToMessage(id, replyText);
  if (!updated) {
    throw new HTTPException(404, { message: "Message not found" });
  }

  return c.json({ data: updated });
}

export async function sendCvLinkToSender(c: Context) {
  const { access } = c.req.valid("json" as never) as { access: "view" | "download" };
  const updated = await sendCvLink(readId(c), access);
  if (!updated) {
    throw new HTTPException(404, { message: "Message not found" });
  }
  return c.json({ data: updated });
}
