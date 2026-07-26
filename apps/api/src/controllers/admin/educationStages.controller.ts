import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import {
  getAllEducationStages,
  updateEducationStage,
  createEducationStage,
  deleteEducationStage,
  type EducationStagePatch,
  type NewEducationStage,
} from "../../services/educationStages.service";

export async function listAllEducationStages(c: Context) {
  const items = await getAllEducationStages();
  return c.json({ data: items });
}

export async function postEducationStage(c: Context) {
  const body = c.req.valid("json" as never) as NewEducationStage;
  try {
    const created = await createEducationStage(body);
    return c.json({ data: created }, 201);
  } catch (err) {
    if (err instanceof Error && /unique/i.test(err.message)) {
      throw new HTTPException(409, { message: `An education stage with slug "${body.slug}" already exists` });
    }
    throw err;
  }
}

export async function patchEducationStage(c: Context) {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) {
    throw new HTTPException(400, { message: "Invalid id" });
  }
  const body = c.req.valid("json" as never) as EducationStagePatch;
  const updated = await updateEducationStage(id, body);
  if (!updated) {
    throw new HTTPException(404, { message: "Education stage not found" });
  }
  return c.json({ data: updated });
}

export async function removeEducationStage(c: Context) {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) {
    throw new HTTPException(400, { message: "Invalid id" });
  }
  const deleted = await deleteEducationStage(id);
  if (!deleted) {
    throw new HTTPException(404, { message: "Education stage not found" });
  }
  return c.json({ data: deleted });
}
