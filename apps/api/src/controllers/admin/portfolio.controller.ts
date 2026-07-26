import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import {
  getAllPortfolioItems,
  updatePortfolioItem,
  createPortfolioItem,
  deletePortfolioItem,
  type PortfolioItemPatch,
  type NewPortfolioItem,
} from "../../services/portfolio.service";

export async function listAllPortfolioItems(c: Context) {
  const items = await getAllPortfolioItems();
  return c.json({ data: items });
}

export async function postPortfolioItem(c: Context) {
  const body = c.req.valid("json" as never) as NewPortfolioItem;
  try {
    const created = await createPortfolioItem(body);
    return c.json({ data: created }, 201);
  } catch (err) {
    if (err instanceof Error && /unique/i.test(err.message)) {
      throw new HTTPException(409, { message: `A project with slug "${body.slug}" already exists` });
    }
    throw err;
  }
}

export async function patchPortfolioItem(c: Context) {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) {
    throw new HTTPException(400, { message: "Invalid id" });
  }
  const body = c.req.valid("json" as never) as PortfolioItemPatch;
  const updated = await updatePortfolioItem(id, body);
  if (!updated) {
    throw new HTTPException(404, { message: "Portfolio item not found" });
  }
  return c.json({ data: updated });
}

export async function removePortfolioItem(c: Context) {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) {
    throw new HTTPException(400, { message: "Invalid id" });
  }
  const deleted = await deletePortfolioItem(id);
  if (!deleted) {
    throw new HTTPException(404, { message: "Portfolio item not found" });
  }
  return c.json({ data: deleted });
}
