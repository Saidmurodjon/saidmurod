import { eq, asc } from "drizzle-orm";
import { getDb } from "../db/client";
import { contactChannels } from "../db/schema";

export async function getPublishedContactChannels() {
  return getDb()
    .select()
    .from(contactChannels)
    .where(eq(contactChannels.status, "published"))
    .orderBy(asc(contactChannels.sortOrder));
}

export async function getAllContactChannels() {
  return getDb().select().from(contactChannels).orderBy(asc(contactChannels.sortOrder));
}

export interface ContactChannelPatch {
  iconKey?: string;
  group?: "direct" | "social";
  value?: string;
  href?: string;
  status?: "draft" | "published";
  sortOrder?: number;
}

export async function updateContactChannel(id: number, patch: ContactChannelPatch) {
  const [updated] = await getDb().update(contactChannels).set(patch).where(eq(contactChannels.id, id)).returning();
  return updated ?? null;
}

export interface NewContactChannel {
  iconKey: string;
  group?: "direct" | "social";
  value: string;
  href: string;
  status?: "draft" | "published";
  sortOrder?: number;
}

export async function createContactChannel(channel: NewContactChannel) {
  const [created] = await getDb().insert(contactChannels).values(channel).returning();
  if (!created) {
    throw new Error("Failed to create contact channel");
  }
  return created;
}

export async function deleteContactChannel(id: number) {
  const [deleted] = await getDb().delete(contactChannels).where(eq(contactChannels.id, id)).returning();
  return deleted ?? null;
}
