import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import { getAllContactMessages, replyToMessage } from "../../services/admin/contact.service";
import { cancelCvLink, listCvLinks, sendCvLink } from "../../services/cvLink.service";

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

export async function listSentCvLinks(c: Context) {
  return c.json({ data: await listCvLinks() });
}

export async function cancelSentCvLink(c: Context) {
  await cancelCvLink(readId(c));
  return c.json({ data: { ok: true } });
}
