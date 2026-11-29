"use client";

import { useEffect, useRef, useState } from "react";
import { Glyph, type GlyphName } from "@/components/instrument/Glyph";
import { Knob } from "@/components/instrument/Knob";
import { cn } from "@/lib/utils";
import { useScene } from "./SceneProvider";

const step = (value: number) => String(value).padStart(2, "0");

/** Which arrow keycap a physical key press should light up for a moment. */
type Flash = "prev" | "next" | null;

type SceneKnobProps = {
  label: string;
  hint: string;
  /** The hint shown on touch screens, where there is no mouse wheel or keyboard */
  touchHint: string;
  previous: string;
  next: string;
};

/**
 * The hero's screen selector: a 3D liquid-glass rotary dial (Knob) with a readout of what is
 * on screen and two arrow keycaps. The physical keyboard works too while the hero is in view:
 * ← → step and 1–6 jump, and the matching arrow keycap sinks as if pressed.
 */
export function SceneKnob({ label, hint, touchHint, previous, next }: SceneKnobProps) {
  const { items, knob, setKnob } = useScene();
  const max = items.length - 1;
  const total = step(max);
  const [flash, setFlash] = useState<Flash>(null);
  const latest = useRef({ knob, max, setKnob });
  const timer = useRef(0);

  useEffect(() => {
    latest.current = { knob, max, setKnob };
  });

  // The real keyboard drives the dial, but only while the hero (and so the screen) is visible
  useEffect(() => {
    const hero = document.getElementById("top");
    let heroVisible = true;
    const watch = new IntersectionObserver(([entry]) => {
      heroVisible = entry.isIntersecting;
    });
    if (hero) watch.observe(hero);

    const press = (which: Flash) => {
      setFlash(which);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setFlash(null), 140);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (!heroVisible || event.altKey || event.ctrlKey || event.metaKey) return;
      // Leave keys alone inside fields and widgets that use arrows themselves (the dial included)
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable], [role=tablist], [role=slider]")) return;

      const { knob: current, max: last, setKnob: set } = latest.current;
      if (event.key === "ArrowRight") {
        set(current === last ? 0 : current + 1);
        press("next");
      } else if (event.key === "ArrowLeft") {
        set(current === 0 ? last : current - 1);
        press("prev");
      } else if (/^[1-9]$/.test(event.key) && Number(event.key) - 1 <= last) {
        set(Number(event.key) - 1);
      } else {
        return;
      }
      event.preventDefault();
    };

    // Touch: a sideways swipe across the hero steps the screen (vertical drags still scroll)
    let swipe: { x: number; y: number } | null = null;
    const onTouchStart = (event: TouchEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.touches.length !== 1 || target?.closest("a, button, [role=slider]")) {
        swipe = null;
        return;
      }
      swipe = { x: event.touches[0].clientX, y: event.touches[0].clientY };
    };
    const onTouchEnd = (event: TouchEvent) => {
      if (!swipe) return;
      const dx = event.changedTouches[0].clientX - swipe.x;
      const dy = event.changedTouches[0].clientY - swipe.y;
      swipe = null;
      if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      const { knob: current, max: last, setKnob: set } = latest.current;
      if (dx < 0) {
        set(current === last ? 0 : current + 1);
        press("next");
      } else {
        set(current === 0 ? last : current - 1);
        press("prev");
      }
      navigator.vibrate?.(8);
    };
    hero?.addEventListener("touchstart", onTouchStart, { passive: true });
    hero?.addEventListener("touchend", onTouchEnd, { passive: true });

    window.addEventListener("keydown", onKeyDown);
    return () => {
      hero?.removeEventListener("touchstart", onTouchStart);
      hero?.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
      watch.disconnect();
      window.clearTimeout(timer.current);
    };
  }, []);

  return (
    <div className="panel-glass flex items-center gap-4 rounded-screen px-4 py-4">
      <Knob
        value={knob}
        max={max}
        onChange={setKnob}
        label={label}
        valueText={(value) => `${step(value)}/${total}: ${items[value].label}`}
      />
      <div className="min-w-0 flex-1">
        <p className="font-legend text-legend uppercase text-fg-3">{label}</p>
        <p className="figures mt-1 flex items-baseline font-legend text-3xl text-fg">
          {/* key: a new element per value, so the drop-in animation replays on every turn */}
          <span key={knob} className="animate-unfold inline-block">
            {step(knob)}
          </span>
          <span className="text-fg-3">/{total}</span>
        </p>
        <p key={`label-${knob}`} className="animate-unfold mt-1 truncate font-legend text-legend uppercase text-fg">
          {items[knob].label}
        </p>
        <div className="mt-3 flex items-center gap-2">
          <ArrowKey label={previous} glyph="chevron-left" pressed={flash === "prev"} onClick={() => setKnob(knob === 0 ? max : knob - 1)} />
          <ArrowKey label={next} glyph="chevron-right" pressed={flash === "next"} onClick={() => setKnob(knob === max ? 0 : knob + 1)} />
        </div>
        <p className="mt-2 text-xs leading-snug text-fg-2 pointer-coarse:hidden">{hint}</p>
        <p className="mt-2 hidden text-xs leading-snug text-fg-2 pointer-coarse:block">{touchHint}</p>
      </div>
    </div>
  );
}

function ArrowKey({
  label,
  glyph,
  pressed,
  onClick,
}: {
  label: string;
  glyph: GlyphName;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      data-pressed={pressed ? "true" : undefined}
      onClick={onClick}
      className="keycap keycap-glass grid size-10 shrink-0 cursor-pointer place-items-center"
    >
      <Glyph name={glyph} className="size-4" />
    </button>
  );
}

/**
 * The name on the screen. While a project is loaded it steps aside and the project's title
 * takes the glass; the h1 itself always stays in the page for screen readers.
 */
export function SceneTitle({ children }: { children: React.ReactNode }) {
  const { items, knob } = useScene();
  return (
    <div className="relative">
      <div
        className={cn(
          "transition-[opacity,translate] duration-300 ease-settle",
          knob === 0 ? "opacity-100" : "translate-y-2 opacity-0",
        )}
      >
        {children}
      </div>
      {/* A project on screen gets a small caption, not a headline: the 3D stays the focus */}
      {knob > 0 && (
        <div aria-hidden key={knob} className="animate-unfold absolute bottom-0 left-0">
          <p className="font-legend text-legend uppercase text-fg-3">
            {step(knob)}/{step(items.length - 1)}
          </p>
          <p className="mt-2 max-w-[18ch] font-legend text-2xl leading-tight font-medium uppercase text-fg sm:text-3xl">{items[knob].label}</p>
          <p className="mt-2 text-base text-fg-2">{items[knob].detail}</p>
        </div>
      )}
    </div>
  );
}
