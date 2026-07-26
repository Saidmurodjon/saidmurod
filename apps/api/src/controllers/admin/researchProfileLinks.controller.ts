import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import {
  getAllProfileLinks,
  updateProfileLink,
  createProfileLink,
  deleteProfileLink,
  type ProfileLinkPatch,
  type NewProfileLink,
} from "../../services/researchProfileLinks.service";

export async function listAllProfileLinks(c: Context) {
  const items = await getAllProfileLinks();
  return c.json({ data: items });
}

export async function postProfileLink(c: Context) {
  const body = c.req.valid("json" as never) as NewProfileLink;
  const created = await createProfileLink(body);
  return c.json({ data: created }, 201);
}

export async function patchProfileLink(c: Context) {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) {
    throw new HTTPException(400, { message: "Invalid id" });
  }
  const body = c.req.valid("json" as never) as ProfileLinkPatch;
  const updated = await updateProfileLink(id, body);
  if (!updated) {
    throw new HTTPException(404, { message: "Profile link not found" });
  }
  return c.json({ data: updated });
}

export async function removeProfileLink(c: Context) {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) {
    throw new HTTPException(400, { message: "Invalid id" });
  }
  const deleted = await deleteProfileLink(id);
  if (!deleted) {
    throw new HTTPException(404, { message: "Profile link not found" });
  }
  return c.json({ data: deleted });
}
