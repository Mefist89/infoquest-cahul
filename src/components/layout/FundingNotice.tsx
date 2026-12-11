"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { footerStrings, type FooterLocale } from "@/data/footer-data";

// The ECOU donor disclaimer as a small one-time note: shown once per device, then remembered.
const NOTICE_KEY = "infoquest.fundingNoticeSeen";

const noopSubscribe = () => () => {};

function readSeen() {
  try {
    return globalThis.localStorage?.getItem(NOTICE_KEY) === "1";
  } catch {
    return true; // Storage blocked: don't nag on every page.
  }
}

export function FundingNotice({ lang }: { lang: FooterLocale }) {
  // The server renders nothing; the browser decides after hydration.
  const seen = useSyncExternalStore(noopSubscribe, readSeen, () => true);
  const [dismissed, setDismissed] = useState(false);
  const t = footerStrings[lang];

  if (seen || dismissed) return null;

  const dismiss = () => {
    try {
      globalThis.localStorage?.setItem(NOTICE_KEY, "1");
    } catch { /* The note still closes for this page. */ }
    setDismissed(true);
  };

  return (
    <div role="dialog" aria-label={t.fundingNoticeLabel} className="fixed inset-x-2 bottom-2 z-40 sm:inset-x-auto sm:bottom-4 sm:left-4 sm:max-w-md">
      <div className="rounded-2xl border border-neon/25 bg-card/95 p-4 shadow-[0_10px_40px_-10px_rgba(0,217,255,0.25)] backdrop-blur">
        <p className="text-sm leading-snug text-muted-foreground">{t.footerDisclaimer}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
          <button type="button" onClick={dismiss} className="focus-ring inline-flex min-h-11 items-center rounded-xl bg-neon px-5 text-sm font-bold text-primary-foreground transition hover:brightness-110">
            {t.fundingNoticeOk}
          </button>
          <Link href={`/${lang}/about`} onClick={dismiss} className="focus-ring inline-flex min-h-11 items-center rounded-lg text-sm font-semibold text-neon underline underline-offset-4 hover:text-foreground">
            {t.footerAbout}
          </Link>
        </div>
      </div>
    </div>
  );
}
