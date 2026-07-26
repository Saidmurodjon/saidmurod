import type { Context } from "hono";
import type { ContactMessage } from "@saidmurod/shared";
import { createContactMessage } from "../services/contact.service";
import { sendContactNotification } from "../utils/email";

export async function submitContactMessage(c: Context) {
  // Body shape is already validated by zValidator in contact.routes.ts before this runs.
  const body = c.req.valid("json" as never) as ContactMessage;
  await createContactMessage(body);

  // Email is best-effort: the message is already safely stored, so a Resend
  // hiccup should never surface as a failed submission to the visitor.
  try {
    await sendContactNotification(body);
  } catch (err) {
    console.error("Failed to send contact notification email:", err);
  }

  return c.json({ data: { received: true } }, 201);
}
