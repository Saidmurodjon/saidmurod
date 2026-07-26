import { getDb } from "../db/client";
import { contactMessages } from "../db/schema";
import type { ContactMessage } from "@saidmurod/shared";

export async function createContactMessage(data: ContactMessage) {
  await getDb().insert(contactMessages).values(data);
}
