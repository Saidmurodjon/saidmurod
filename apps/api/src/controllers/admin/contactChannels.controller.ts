import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import {
  getAllContactChannels,
  updateContactChannel,
  createContactChannel,
  deleteContactChannel,
  type ContactChannelPatch,
  type NewContactChannel,
} from "../../services/contactChannels.service";

export async function listAllContactChannels(c: Context) {
  const items = await getAllContactChannels();
  return c.json({ data: items });
}

export async function postContactChannel(c: Context) {
  const body = c.req.valid("json" as never) as NewContactChannel;
  try {
    const created = await createContactChannel(body);
    return c.json({ data: created }, 201);
  } catch (err) {
    if (err instanceof Error && /unique/i.test(err.message)) {
      throw new HTTPException(409, { message: `A contact channel with icon "${body.iconKey}" already exists` });
    }
    throw err;
  }
}

export async function patchContactChannel(c: Context) {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) {
    throw new HTTPException(400, { message: "Invalid id" });
  }
  const body = c.req.valid("json" as never) as ContactChannelPatch;
  const updated = await updateContactChannel(id, body);
  if (!updated) {
    throw new HTTPException(404, { message: "Contact channel not found" });
  }
  return c.json({ data: updated });
}

export async function removeContactChannel(c: Context) {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) {
    throw new HTTPException(400, { message: "Invalid id" });
  }
  const deleted = await deleteContactChannel(id);
  if (!deleted) {
    throw new HTTPException(404, { message: "Contact channel not found" });
  }
  return c.json({ data: deleted });
}
