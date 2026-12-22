// Emails of the visitor sign-in flow: confirm your address, reset your password.
// The recipient's name is deliberately left out: whoever registers types it, so
// it would let anyone send their own words to a stranger's inbox.
import type { AuthLocale } from "@saidmurod/shared";
import { escapeHtml, sendEmail } from "./email";

interface MailText {
  subject: string;
  body: string;
  button: string;
  ignore: string;
}

const HELLO: Record<AuthLocale, string> = { uz: "Assalomu alaykum!", ru: "Здравствуйте!", en: "Hello!" };

const VERIFY: Record<AuthLocale, MailText> = {
  uz: {
    subject: "saidmurod.com: emailingizni tasdiqlang",
    body: "saidmurod.com saytida shu manzil bilan hisob ochildi. Manzil sizniki ekanini tasdiqlash uchun tugmani bosing. Havola 24 soat ishlaydi.",
    button: "Emailni tasdiqlash",
    ignore: "Hisobni siz ochmagan bo'lsangiz, tugmani bosmang va xatga e'tibor bermang.",
  },
  ru: {
    subject: "saidmurod.com: подтвердите email",
    body: "На сайте saidmurod.com создан аккаунт с этим адресом. Нажмите кнопку, чтобы подтвердить, что адрес ваш. Ссылка действует 24 часа.",
    button: "Подтвердить email",
    ignore: "Если вы не создавали аккаунт, не нажимайте кнопку и просто проигнорируйте письмо.",
  },
  en: {
    subject: "saidmurod.com: confirm your email",
    body: "An account was created on saidmurod.com with this address. Press the button to confirm the address is yours. The link works for 24 hours.",
    button: "Confirm email",
    ignore: "If you did not create this account, do not press the button and ignore this email.",
  },
};

const RESET: Record<AuthLocale, MailText> = {
  uz: {
    subject: "saidmurod.com: parolni tiklash",
    body: "Hisobingiz parolini tiklash so'raldi. Yangi parol o'rnatish uchun tugmani bosing. Havola 1 soat ishlaydi va faqat bir marta.",
    button: "Yangi parol o'rnatish",
    ignore: "Buni siz so'ramagan bo'lsangiz, xatga e'tibor bermang, parolingiz o'zgarmaydi.",
  },
  ru: {
    subject: "saidmurod.com: восстановление пароля",
    body: "Для вашего аккаунта запрошено восстановление пароля. Нажмите кнопку, чтобы задать новый пароль. Ссылка действует 1 час и только один раз.",
    button: "Задать новый пароль",
    ignore: "Если вы этого не запрашивали, просто проигнорируйте письмо, пароль не изменится.",
  },
  en: {
    subject: "saidmurod.com: reset your password",
    body: "A password reset was requested for your account. Press the button to set a new password. The link works for 1 hour and only once.",
    button: "Set a new password",
    ignore: "If you did not ask for this, ignore this email and your password will not change.",
  },
};

// The plain-text part mirrors the HTML: mail without one is more likely to be
// treated as spam. Styles are inline because mail clients drop stylesheets.
function sendLinkEmail(to: string, locale: AuthLocale, text: MailText, href: string): Promise<void> {
  const link = escapeHtml(href);
  return sendEmail({
    to,
    subject: text.subject,
    text: [HELLO[locale], text.body, `${text.button}: ${href}`, text.ignore].join("\n\n"),
    html: `
      <p>${escapeHtml(HELLO[locale])}</p>
      <p>${escapeHtml(text.body)}</p>
      <p><a href="${link}" style="display:inline-block;padding:12px 20px;border-radius:8px;background:#1f2937;color:#ffffff;text-decoration:none">${escapeHtml(text.button)}</a></p>
      <p style="color:#666;font-size:12px;word-break:break-all">${link}</p>
      <p style="color:#666;font-size:13px">${escapeHtml(text.ignore)}</p>
    `,
  });
}

export function sendVerifyEmail(to: string, locale: AuthLocale, href: string): Promise<void> {
  return sendLinkEmail(to, locale, VERIFY[locale], href);
}

export function sendResetEmail(to: string, locale: AuthLocale, href: string): Promise<void> {
  return sendLinkEmail(to, locale, RESET[locale], href);
}
