import "server-only";

import { createHmac } from "node:crypto";
import { Resend } from "resend";
import { CONTACT_EMAIL } from "@/data/contact";
import type { ContactMessage } from "./validation";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/gu, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

export function contactFingerprint(key: string, value: string) {
  return createHmac("sha256", key).update(value).digest("hex");
}

export async function sendContactEmail(message: ContactMessage, apiKey: string) {
  const resend = new Resend(apiKey);
  const text = `InfoQuest — сообщение с сайта / Mesaj de pe site\n\nИмя / Nume: ${message.name}\nE-mail: ${message.email}\nЯзык / Limbă: ${message.locale.toUpperCase()}\n\n${message.message}`;
  const html = `<h2>InfoQuest · Обратная связь / Contact</h2><p><strong>Имя / Nume:</strong> ${escapeHtml(message.name)}<br><strong>E-mail:</strong> ${escapeHtml(message.email)}<br><strong>Язык / Limbă:</strong> ${message.locale.toUpperCase()}</p><hr><p style="white-space:pre-wrap">${escapeHtml(message.message)}</p>`;
  return resend.emails.send({
    // The Resend service sender works without access to domain DNS. It can send
    // only to the connected account's email, which is the fixed CONTACT_EMAIL.
    from: process.env.CONTACT_FROM || "InfoQuest <onboarding@resend.dev>",
    to: [CONTACT_EMAIL],
    replyTo: message.email,
    subject: message.locale === "ro" ? "InfoQuest — mesaj nou de pe site" : "InfoQuest — новое сообщение с сайта",
    text,
    html,
  }, {
    // Same message + retry uses the same provider key for 24 hours, including
    // retries after a network timeout. No visitor email/content appears in the key.
    idempotencyKey: `contact/${contactFingerprint(apiKey, JSON.stringify(message))}`,
    signal: AbortSignal.timeout(12000),
  });
}
