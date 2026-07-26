import type { Context } from "hono";
import { getPublishedPublications } from "../services/publications.service";

export async function listPublications(c: Context) {
  const items = await getPublishedPublications();
  return c.json({ data: items });
}
