"use client";

import { useEffect, useId, useRef, useState } from "react";
import { KeyButton, KeyLink } from "./Key";

type HireKeyProps = {
  labels: { hire: string; resume: string; project: string };
  resumeHref: string;
  email: string;
};

/**
 * The one orange key. Pressing it latches it down and unfolds the two ways to hire:
 * download the résumé (roles) or write an email (projects). Escape closes it.
 */
export function HireKey({ labels, resumeHref, email }: HireKeyProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const firstOption = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!open) return;
    firstOption.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="flex flex-col gap-4">
      <KeyButton
        legend={labels.hire}
        glyph="circle"
        variant="action"
        pressed={open}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        className="min-h-20 w-full text-base"
      />
      <div id={panelId} hidden={!open} className="animate-unfold grid grid-cols-2 gap-3">
        <KeyLink ref={firstOption} href={resumeHref} download legend={labels.resume} glyph="arrow-down" variant="glass" />
        <KeyLink href={`mailto:${email}`} legend={labels.project} glyph="arrow-up-right" variant="glass" />
      </div>
    </div>
  );
}
