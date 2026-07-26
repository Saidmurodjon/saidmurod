import type { Context } from "hono";
import { getAllPublications } from "../services/publications.service";

export async function listPublications(c: Context) {
  const items = await getAllPublications();
  return c.json({ data: items });
}
