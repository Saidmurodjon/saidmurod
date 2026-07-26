import { asc } from "drizzle-orm";
import { getDb } from "../db/client";
import { publications } from "../db/schema";

export async function getAllPublications() {
  return getDb().select().from(publications).orderBy(asc(publications.sortOrder));
}
