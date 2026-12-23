// Personal links to the CV, one per request. Kept in the database rather than
// signed, so that the owner can cancel one at any moment.
import { and, eq, gt, lte } from "drizzle-orm";
import type { CvAccess, CvLinkInfo, CvOpenResult } from "@saidmurod/shared";
import { getDb } from "../db/client";
import { cvLinks } from "../db/schema";
import { sendCvLinkEmail } from "../utils/email";
import { randomToken, sha256 } from "../utils/token";
import { getContactMessageById, markMessageReplied } from "./admin/contact.service";

export const CV_LINK_DAYS = 14;
// A phone and a computer, with one to spare. Forwarding the link to a group
// uses the places up instead of opening the CV to everybody.
const MAX_DEVICES = 3;

// The reply is recorded last, so a failed email is never shown as answered. A
// new link for the same message replaces the earlier one.
export async function sendCvLink(messageId: number, access: CvAccess) {
  const message = await getContactMessageById(messageId);
  if (!message) return null;
  const token = randomToken();
  const link = {
    tokenHash: await sha256(token),
    access,
    devices: [],
    expiresAt: new Date(Date.now() + CV_LINK_DAYS * 24 * 60 * 60 * 1000),
  };
  const db = getDb();
  await db.delete(cvLinks).where(lte(cvLinks.expiresAt, new Date()));
  await db.insert(cvLinks).values({ messageId, ...link }).onConflictDoUpdate({ target: cvLinks.messageId, set: link });
  try {
    await sendCvLinkEmail(message.email, token, CV_LINK_DAYS);
  } catch (err) {
    // Nobody has this link, so the admin panel must not list it as open.
    await cancelCvLink(messageId);
    throw err;
  }
  const allowed = access === "download" ? "ko'rish va yuklab olish" : "faqat ko'rish";
  return markMessageReplied(messageId, `CV havolasi yuborildi (${allowed}, ${CV_LINK_DAYS} kun).`);
}

async function findLink(token: string) {
  const rows = await getDb()
    .select()
    .from(cvLinks)
    .where(and(eq(cvLinks.tokenHash, await sha256(token)), gt(cvLinks.expiresAt, new Date())));
  return rows[0] ?? null;
}

// Lets a browser in, giving it one of the link's places if it is new.
export async function openCvLink(token: string, device: string): Promise<CvOpenResult> {
  const link = await findLink(token);
  if (!link) return "invalid";
  const deviceHash = await sha256(device);
  if (link.devices.includes(deviceHash)) return link.access;
  if (link.devices.length >= MAX_DEVICES) return "too_many_devices";
  // Only if the list is still the one just read: two browsers opening the link
  // at the same moment must not both take the last place.
  const updated = await getDb()
    .update(cvLinks)
    .set({ devices: [...link.devices, deviceHash] })
    .where(and(eq(cvLinks.messageId, link.messageId), eq(cvLinks.devices, link.devices)))
    .returning();
  return updated.length > 0 ? link.access : openCvLink(token, device);
}

// What this browser may do with the file right now; null after a cancellation.
export async function getCvAccess(token: string, device: string): Promise<CvAccess | null> {
  const link = await findLink(token);
  return link?.devices.includes(await sha256(device)) ? link.access : null;
}

export async function listCvLinks(): Promise<CvLinkInfo[]> {
  const rows = await getDb().select().from(cvLinks).where(gt(cvLinks.expiresAt, new Date()));
  return rows.map(({ messageId, access, devices, expiresAt }) => ({
    messageId,
    access,
    devices: devices.length,
    expiresAt: expiresAt.toISOString(),
  }));
}

export async function cancelCvLink(messageId: number): Promise<void> {
  await getDb().delete(cvLinks).where(eq(cvLinks.messageId, messageId));
}
