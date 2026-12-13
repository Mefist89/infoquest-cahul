"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Modal } from "@/components/Modal";
import { contactCopy } from "@/data/contact";
import type { FooterLocale } from "@/data/footer-data";
import { ContactForm } from "./ContactForm";

export function ContactButton({ locale }: { locale: FooterLocale }) {
  const [open, setOpen] = useState(false);
  const t = contactCopy[locale];
  return <>
    <button type="button" onClick={() => setOpen(true)} className="focus-ring inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-neon px-6 py-3 text-sm font-black text-primary-foreground shadow-[0_0_28px_rgba(0,217,255,0.16)] transition hover:brightness-110">
      <Send className="size-4" aria-hidden="true" />{t.title}
    </button>
    {open && <Modal title={t.title} closeLabel={t.close} onClose={() => setOpen(false)}>
      <ContactForm locale={locale} />
    </Modal>}
  </>;
}
