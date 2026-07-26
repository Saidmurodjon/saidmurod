import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import {
  getAllProfessions,
  updateProfession,
  createProfession,
  deleteProfession,
  type ProfessionPatch,
  type NewProfession,
} from "../../services/professions.service";

export async function listAllProfessions(c: Context) {
  const items = await getAllProfessions();
  return c.json({ data: items });
}

export async function postProfession(c: Context) {
  const body = c.req.valid("json" as never) as NewProfession;
  try {
    const created = await createProfession(body);
    return c.json({ data: created }, 201);
  } catch (err) {
    if (err instanceof Error && /unique/i.test(err.message)) {
      throw new HTTPException(409, { message: `A profession with slug "${body.slug}" already exists` });
    }
    throw err;
  }
}

export async function patchProfession(c: Context) {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) {
    throw new HTTPException(400, { message: "Invalid id" });
  }
  const body = c.req.valid("json" as never) as ProfessionPatch;
  const updated = await updateProfession(id, body);
  if (!updated) {
    throw new HTTPException(404, { message: "Profession not found" });
  }
  return c.json({ data: updated });
}

export async function removeProfession(c: Context) {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) {
    throw new HTTPException(400, { message: "Invalid id" });
  }
  const deleted = await deleteProfession(id);
  if (!deleted) {
    throw new HTTPException(404, { message: "Profession not found" });
  }
  return c.json({ data: deleted });
}
