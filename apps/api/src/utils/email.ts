import { Resend } from "resend";
import { env } from "../config/env";
import type { ContactMessage } from "@saidmurod/shared";

// Built on each use: it only holds the key, and a cached one would outlive a
// changed key (in tests it sent other files' mail to the real API).
function getResendClient(): Resend {
  if (!env.resendApiKey) {
    throw new Error("RESEND_API_KEY is not set");
  }
  return new Resend(env.resendApiKey);
}

// Exported for authEmail.ts: every value placed into mail HTML goes through this.
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function nl2br(value: string): string {
  return escapeHtml(value).replace(/\n/g, "<br>");
}

// The Resend SDK does not throw on API errors — it resolves with
// `{ data: null, error }`. Without this check a failed send (bad recipient,
// rate limit, etc.) would silently look like success to every caller.
async function assertSent(result: Awaited<ReturnType<Resend["emails"]["send"]>>): Promise<void> {
  if (result.error) {
    throw new Error(`Resend failed to send email: ${result.error.message}`);
  }
}

// Sends one automatic email (no reply expected). Lets authEmail.ts build its
// own content while the Resend client and the error check stay in this file.
export async function sendEmail(mail: { to: string; subject: string; html: string; text: string }): Promise<void> {
  const result = await getResendClient().emails.send({ from: "saidmurod.com <noreply@saidmurod.com>", ...mail });
  await assertSent(result);
}

// Best-effort — a contact message is already saved to the DB before this
// runs, so a Resend outage should never make the form itself look broken.
export async function sendContactNotification(message: ContactMessage): Promise<void> {
  const client = getResendClient();
  const dashboardUrl = `${env.webBaseUrl}/admin/messages`;

  const result = await client.emails.send({
    from: "saidmurod.com <noreply@saidmurod.com>",
    to: env.contactNotifyEmail,
    replyTo: message.email,
    subject: message.subject ? `[saidmurod.com] ${message.subject}` : `[saidmurod.com] New message from ${message.name}`,
    html: `
      <p><strong>Name:</strong> ${escapeHtml(message.name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(message.email)}</p>
      ${message.subject ? `<p><strong>Subject:</strong> ${escapeHtml(message.subject)}</p>` : ""}
      <p><strong>Message:</strong></p>
      <p>${nl2br(message.message)}</p>
      <hr>
      <p><a href="${dashboardUrl}">Reply in the admin dashboard →</a></p>
      <p style="color:#888;font-size:12px">Sent from ${env.webBaseUrl}</p>
    `,
  });
  await assertSent(result);
}

// Sends the admin's reply directly to the original sender, quoting their
// message for context. Reply-To is the notify inbox so a follow-up reply
// from the visitor lands back with the admin, not with Resend/no-reply.
export async function sendContactReply(to: string, originalMessage: string, replyText: string): Promise<void> {
  const client = getResendClient();

  const result = await client.emails.send({
    from: "Saidmurod Hamdam <noreply@saidmurod.com>",
    to,
    replyTo: env.contactNotifyEmail,
    subject: "Re: your message to saidmurod.com",
    html: `
      <p>${nl2br(replyText)}</p>
      <hr>
      <p style="color:#888;font-size:13px">Your original message:</p>
      <p style="color:#888;font-size:13px">${nl2br(originalMessage)}</p>
      <p style="color:#888;font-size:12px">${env.webBaseUrl}</p>
    `,
  });
  await assertSent(result);
}

// All three languages in one mail: a contact message doesn't record which
// language its sender was reading the site in.
export async function sendCvLinkEmail(to: string, token: string, days: number): Promise<void> {
  const lines = [
    { locale: "en", text: `Here is the CV you asked for. The link works for ${days} days.`, link: "Open the CV" },
    { locale: "uz", text: `Siz so'ragan CV. Havola ${days} kun ishlaydi.`, link: "CV'ni ochish" },
    { locale: "ru", text: `Резюме, которое вы запросили. Ссылка действует ${days} дней.`, link: "Открыть резюме" },
  ].map((line) => ({ ...line, href: `${env.webBaseUrl}/${line.locale}/cv?access=${token}` }));

  const result = await getResendClient().emails.send({
    from: "Saidmurod Hamdam <noreply@saidmurod.com>",
    to,
    replyTo: env.contactNotifyEmail,
    subject: "CV: Saidmurod Hamdam",
    text: lines.map((line) => `${line.text}\n${line.href}`).join("\n\n"),
    html: lines
      .map((line) => `<p>${escapeHtml(line.text)}<br><a href="${escapeHtml(line.href)}">${escapeHtml(line.link)}</a></p>`)
      .join(""),
  });
  await assertSent(result);
}
