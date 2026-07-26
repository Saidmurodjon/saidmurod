import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import {
  getAllPublications,
  updatePublication,
  createPublication,
  deletePublication,
  type PublicationPatch,
  type NewPublication,
} from "../../services/publications.service";

export async function listAllPublications(c: Context) {
  const items = await getAllPublications();
  return c.json({ data: items });
}

export async function postPublication(c: Context) {
  const body = c.req.valid("json" as never) as NewPublication;
  try {
    const created = await createPublication(body);
    return c.json({ data: created }, 201);
  } catch (err) {
    if (err instanceof Error && /unique/i.test(err.message)) {
      throw new HTTPException(409, { message: `A publication with title "${body.title}" already exists` });
    }
    throw err;
  }
}

export async function patchPublication(c: Context) {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) {
    throw new HTTPException(400, { message: "Invalid id" });
  }
  const body = c.req.valid("json" as never) as PublicationPatch;
  const updated = await updatePublication(id, body);
  if (!updated) {
    throw new HTTPException(404, { message: "Publication not found" });
  }
  return c.json({ data: updated });
}

export async function removePublication(c: Context) {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) {
    throw new HTTPException(400, { message: "Invalid id" });
  }
  const deleted = await deletePublication(id);
  if (!deleted) {
    throw new HTTPException(404, { message: "Publication not found" });
  }
  return c.json({ data: deleted });
}
