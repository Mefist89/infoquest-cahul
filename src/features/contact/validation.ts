import { CONTACT_LIMITS } from "@/data/contact";

export type ContactMessage = { name: string; email: string; message: string; locale: "ru" | "ro" };

export function validateContactMessage(input: unknown): ContactMessage | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const body = input as Record<string, unknown>;
  if (body.website !== undefined && body.website !== "") return null;
  if (typeof body.name !== "string" || typeof body.email !== "string" || typeof body.message !== "string") return null;

  const name = body.name.trim().replace(/\s+/gu, " ");
  const email = body.email.trim();
  const message = body.message.replace(/\r\n?/gu, "\n").trim();
  if (!name || name.length > CONTACT_LIMITS.name || /[\u0000-\u001f\u007f]/u.test(name)) return null;
  if (email.length > CONTACT_LIMITS.email || /[\u0000-\u001f\u007f]/u.test(email) || !/^[^\s@<>";,]+@[^\s@<>";,]+\.[^\s@<>";,]+$/u.test(email)) return null;
  if (message.length < CONTACT_LIMITS.messageMin || message.length > CONTACT_LIMITS.message || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(message)) return null;

  return { name, email, message, locale: body.locale === "ro" ? "ro" : "ru" };
}
