"use client";

import { type FormEvent, useId, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { CONTACT_EMAIL, CONTACT_LIMITS, contactCopy } from "@/data/contact";
import type { FooterLocale } from "@/data/footer-data";

const inputStyle = "focus-ring mt-1.5 min-h-12 w-full rounded-xl border border-neon/25 bg-background/70 px-3.5 py-2.5 text-base text-foreground disabled:opacity-60";

export function ContactForm({ locale }: { locale: FooterLocale }) {
  const t = contactCopy[locale];
  const id = useId();
  const pendingRef = useRef(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pendingRef.current) return;
    const form = new FormData(event.currentTarget);
    pendingRef.current = true;
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.get("name"), email: form.get("email"), message: form.get("message"), website: form.get("website"), locale }),
        signal: AbortSignal.timeout(25000),
      });
      const result = await response.json() as { ok?: boolean; error?: string };
      if (!response.ok || result.ok !== true) {
        setError(result.error === "rate_limited" ? t.rateLimit : result.error === "invalid_input" || result.error === "too_large" ? t.invalid : t.failed);
        setStatus("idle");
        return;
      }
      setStatus("sent");
    } catch {
      setError(t.failed);
      setStatus("idle");
    } finally {
      pendingRef.current = false;
    }
  }

  if (status === "sent") return <div role="status" className="rounded-2xl border border-success/40 bg-success/10 p-5 text-center">
    <CheckCircle2 className="mx-auto size-10 text-success" aria-hidden="true" />
    <h3 className="mt-3 text-lg font-bold text-foreground">{t.sentTitle}</h3>
    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.sentText}</p>
  </div>;

  const pending = status === "sending";
  return <form onSubmit={submit} className="space-y-4" aria-busy={pending}>
    <p className="text-sm leading-relaxed text-muted-foreground">{t.description}</p>
    <fieldset disabled={pending} className="space-y-3.5">
      <div>
        <label htmlFor={`${id}-name`} className="text-sm font-semibold text-foreground">{t.name}</label>
        <input id={`${id}-name`} name="name" autoComplete="name" required maxLength={CONTACT_LIMITS.name} className={inputStyle} />
      </div>
      <div>
        <label htmlFor={`${id}-email`} className="text-sm font-semibold text-foreground">{t.email}</label>
        <input id={`${id}-email`} name="email" type="email" autoComplete="email" required maxLength={CONTACT_LIMITS.email} className={inputStyle} />
      </div>
      <div>
        <label htmlFor={`${id}-message`} className="text-sm font-semibold text-foreground">{t.message}</label>
        <textarea id={`${id}-message`} name="message" required minLength={CONTACT_LIMITS.messageMin} maxLength={CONTACT_LIMITS.message} rows={4} aria-describedby={`${id}-message-hint`} className={`${inputStyle} resize-y`} />
        <p id={`${id}-message-hint`} className="mt-1 text-sm text-muted-foreground">{t.messageHint}</p>
      </div>
      <div aria-hidden="true" className="absolute -left-[10000px] top-0 h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
    </fieldset>
    <p className="text-sm leading-relaxed text-muted-foreground">{t.privacy} <Link href={`/${locale}/privacy`} className="focus-ring rounded text-neon underline underline-offset-2">{t.privacyLink}</Link></p>
    {error && <p role="alert" className="rounded-xl border border-danger/35 bg-danger/10 px-3 py-2 text-sm leading-relaxed text-danger">{error}</p>}
    <button type="submit" disabled={pending} className="focus-ring flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-neon px-4 py-3 text-sm font-black text-primary-foreground transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60">
      {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}{pending ? t.sending : t.send}
    </button>
    <p className="text-center text-sm leading-relaxed text-muted-foreground">{t.direct} <a href={`mailto:${CONTACT_EMAIL}`} className="focus-ring break-all rounded font-semibold text-neon underline underline-offset-2">{CONTACT_EMAIL}</a></p>
  </form>;
}
