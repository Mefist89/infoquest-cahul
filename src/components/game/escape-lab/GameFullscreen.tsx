"use client";

import { Maximize2, Minimize2 } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { escapeLabCopy, type EscapeLocale } from "./escape-lab-copy";
import styles from "./game-fullscreen.module.css";
import neon from "./neon-interface.module.css";

type DisplayMode = "windowed" | "native" | "expanded";

export function GameFullscreen({ children, locale }: { children: ReactNode; locale: EscapeLocale }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [mode, setMode] = useState<DisplayMode>("windowed");
  const [pending, setPending] = useState(false);
  const expanded = mode !== "windowed";
  const t = escapeLabCopy[locale].fullscreen;

  useEffect(() => {
    function syncFullscreen() {
      if (document.fullscreenElement === rootRef.current) {
        setMode("native");
      } else {
        setMode((current) => current === "native" ? "windowed" : current);
      }
    }
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [expanded]);

  useEffect(() => {
    if (!expanded) return;
    async function exitOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      try {
        if (document.fullscreenElement === rootRef.current) {
          await document.exitFullscreen();
        } else {
          setMode("windowed");
        }
      } catch {
        return;
      }
      buttonRef.current?.focus();
    }
    document.addEventListener("keydown", exitOnEscape);
    return () => document.removeEventListener("keydown", exitOnEscape);
  }, [expanded]);

  async function toggleFullscreen() {
    const root = rootRef.current;
    if (!root || pending) return;
    setPending(true);
    try {
      if (document.fullscreenElement === root) {
        await document.exitFullscreen();
      } else if (expanded) {
        setMode("windowed");
      } else {
        // Keep the game usable in browsers that do not support element fullscreen.
        try {
          await root.requestFullscreen();
          if (root.isConnected && document.fullscreenElement === root) setMode("native");
        } catch {
          if (root.isConnected) setMode("expanded");
        }
      }
    } catch {
      if (root.isConnected) setMode(document.fullscreenElement === root ? "native" : "windowed");
    } finally {
      if (root.isConnected) setPending(false);
    }
  }

  return (
    <div ref={rootRef} className={`${styles.frame} ${neon.interface}`} data-expanded={expanded}>
      <div className="flex shrink-0 items-center justify-end gap-3">
        {expanded && <span className="text-xs font-semibold text-slate-400">{t.exitHint}</span>}
        <button
          ref={buttonRef}
          type="button"
          onClick={toggleFullscreen}
          disabled={pending}
          aria-pressed={expanded}
          className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-xl border border-neon/45 bg-slate-950/90 px-4 text-sm font-bold text-neon transition hover:bg-neon/15 disabled:opacity-60"
        >
          {expanded ? <Minimize2 className="size-4" aria-hidden="true" /> : <Maximize2 className="size-4" aria-hidden="true" />}
          {expanded ? t.exit : t.enter}
        </button>
      </div>
      <div className={styles.content}>{children}</div>
    </div>
  );
}
