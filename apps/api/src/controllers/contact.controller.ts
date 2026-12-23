import type { Context } from "hono";
import type { ContactMessage } from "@saidmurod/shared";
import { createContactMessage } from "../services/contact.service";
import { isThrottled } from "../services/throttle.service";
import { sendContactNotification } from "../utils/email";

// Resend's free plan sends 100 emails a day; sign-up and reset mail may use 80 of
// them (auth.controller.ts). Past this cap messages still reach the admin panel.
const NOTIFICATIONS_PER_DAY = 15;

export async function submitContactMessage(c: Context) {
  // Body shape is already validated by zValidator in contact.routes.ts before this runs.
  const body = c.req.valid("json" as never) as ContactMessage;
  await createContactMessage(body);

  // Email is best-effort: the message is already safely stored, so a Resend
  // hiccup should never surface as a failed submission to the visitor.
  try {
    if (await isThrottled("mail:contact", NOTIFICATIONS_PER_DAY, 24 * 60)) {
      console.error("Contact notification skipped: daily cap reached");
    } else {
      await sendContactNotification(body);
    }
  } catch (err) {
    console.error("Failed to send contact notification email:", err);
  }

  return c.json({ data: { received: true } }, 201);
}
