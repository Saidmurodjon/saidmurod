import type { Context } from "hono";
import { getPublishedPortfolioItems } from "../services/portfolio.service";

export async function listPortfolioItems(c: Context) {
  const items = await getPublishedPortfolioItems();
  return c.json({ data: items });
}
