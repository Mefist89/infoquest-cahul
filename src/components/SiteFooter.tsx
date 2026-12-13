import type { ReactNode } from "react";
import Link from "next/link";
import { footerStrings, type FooterLocale } from "@/data/footer-data";
import { CONTACT_EMAIL, contactCopy } from "@/data/contact";
import { ContactButton } from "@/components/contact/ContactButton";

export function SiteFooter({ lang, beforeLegal }: { lang: FooterLocale; beforeLegal?: ReactNode }) {
  const t = footerStrings[lang];

  return (
    <footer className="relative border-t border-neon/15 bg-slate-950/35">
      <div className="mx-auto max-w-6xl px-4 pb-24 pt-14 sm:py-14">
        {beforeLegal}

        <section aria-label={contactCopy[lang].title} className={`${beforeLegal ? "mt-12" : ""} relative overflow-hidden rounded-3xl border border-neon/25 bg-slate-950/55 p-6 shadow-[0_0_50px_rgba(0,217,255,0.06)] sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-8`}>
          <div className="max-w-xl">
            <h2 className="text-xl font-black text-foreground sm:text-2xl">{contactCopy[lang].heading}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{contactCopy[lang].description}</p>
          </div>
          <div className="mt-5 flex shrink-0 flex-col items-start gap-3 sm:mt-0 sm:items-end">
            <ContactButton locale={lang} />
            <a href={`mailto:${CONTACT_EMAIL}`} className="focus-ring break-all rounded text-sm font-semibold text-neon underline-offset-4 hover:underline">{CONTACT_EMAIL}</a>
          </div>
        </section>

        <div className="mt-10 border-t border-neon/10 pt-8 text-center text-sm text-muted-foreground">
          <p className="mx-auto mb-5 max-w-3xl text-sm leading-relaxed text-muted-foreground">{lang === "ru" ? "Двуязычная образовательная игра для школьников, учителей, семей и всего сообщества. Учись распознавать мошенничество, дезинформацию, дипфейки и цифровые угрозы." : "Joc educațional bilingv pentru elevi, profesori, familii și întreaga comunitate. Învață să recunoști fraudele, dezinformarea, deepfake-urile și amenințările digitale."}</p>
          <div className="mb-4 flex flex-col items-center justify-center gap-2 sm:flex-row sm:gap-6">
            <span className="font-semibold text-foreground/80">{t.footerHackathon}</span>
            <span className="hidden text-neon/30 sm:inline">•</span>
            <span className="font-semibold text-neon/80">{t.footerAi}</span>
          </div>
          <div className="flex flex-col items-center justify-center gap-2 sm:flex-row sm:gap-8">
            <span>{t.footerCopyright}</span>
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
              <Link href={`/${lang}/privacy`} className="focus-ring inline-flex min-h-11 items-center rounded-lg px-2 transition hover:text-neon">{t.footerPrivacy}</Link>
              <Link href={`/${lang}/terms`} className="focus-ring inline-flex min-h-11 items-center rounded-lg px-2 transition hover:text-neon">{t.footerTerms}</Link>
              <Link href={`/${lang}/about`} className="focus-ring inline-flex min-h-11 items-center rounded-lg px-2 transition hover:text-neon">{t.footerAbout}</Link>
            </div>
          </div>
          <p className="mx-auto mt-6 max-w-4xl text-sm leading-relaxed text-muted-foreground/80">{t.footerDisclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
