import type { Context } from "hono";
import { getPublishedProfileLinks } from "../services/researchProfileLinks.service";

export async function listProfileLinks(c: Context) {
  const items = await getPublishedProfileLinks();
  return c.json({ data: items });
}
