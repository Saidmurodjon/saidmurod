import type { Context } from "hono";
import { getPublishedContactChannels } from "../services/contactChannels.service";

export async function listContactChannels(c: Context) {
  const items = await getPublishedContactChannels();
  return c.json({ data: items });
}
