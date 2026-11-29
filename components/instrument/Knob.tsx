"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type KnobProps = {
  value: number;
  /** Highest step; steps go from 0 to max */
  max: number;
  onChange: (value: number) => void;
  /** Accessible name */
  label: string;
  /** What each step means, read out by screen readers */
  valueText: (value: number) => string;
  className?: string;
  /** Outer size in px (ticks included) */
  size?: number;
};

/** The dial turns through 270°, from 7:30 to 4:30 like a real potentiometer. */
const sweep = 270;
/** Pixels of drag (in any direction) per step */
const dragPerStep = 22;
/** Below this much movement, a press counts as a click */
const tapSlop = 5;
/** Ring the ticks sit on, and the progress arc, in the 120×120 drawing */
const tickRadius = 56;
const arcRadius = 50;
const arcLength = 2 * Math.PI * arcRadius;
/** How far the glass body leans toward the pointer, in degrees */
const lean = 14;

/** Rounds drawing coordinates, so the server and the browser print exactly the same numbers. */
const fixed = (value: number) => Math.round(value * 1000) / 1000;

/** Angle of a step, in degrees clockwise from 12 o'clock. */
const stepAngle = (step: number, max: number) => -sweep / 2 + (step / max) * sweep;

/**
 * A rotary selector made of liquid glass, like the 3D glass icons of iOS:
 * - the body is a clear, blurred glass dome with a light-catching rim and a specular highlight;
 *   it leans toward the pointer in 3D, while the light stays put and only the grooves and the
 *   indicator turn with the value, as on a real object;
 * - drag it in any direction (up or right turns it up), click it to step forward (wraps),
 *   roll the mouse wheel over it, or click a tick to jump there;
 * - it is an ARIA slider: arrows, Page Up/Down and Home/End work from the keyboard.
 */
export function Knob({ value, max, onChange, label, valueText, className, size = 128 }: KnobProps) {
  const body = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; start: number; moved: boolean; touch: boolean } | null>(null);
  const latest = useRef({ value, onChange });
  const [dragging, setDragging] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const angle = stepAngle(value, max);

  // Event listeners outside React's render read the newest value through this ref
  useEffect(() => {
    latest.current = { value, onChange };
  });

  const clamp = (next: number) => Math.max(0, Math.min(max, next));

  const set = (next: number, touch = false) => {
    const target = clamp(next);
    if (target === latest.current.value) return;
    latest.current.onChange(target);
    // A tiny detent "click" under the finger, where phones support it
    if (touch) navigator.vibrate?.(8);
  };

  // Mouse wheel over the dial turns it (one step per notch, at most ~10 per second)
  useEffect(() => {
    const element = body.current;
    if (!element) return;
    let last = 0;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const now = performance.now();
      if (now - last < 90) return;
      last = now;
      const { value: current, onChange: change } = latest.current;
      const next = Math.max(0, Math.min(max, current + (event.deltaY > 0 ? 1 : -1)));
      if (next !== current) change(next);
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [max]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      start: value,
      moved: false,
      touch: event.pointerType !== "mouse",
    };
    setDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    // The glass leans toward the pointer (mouse only; touch has no hover)
    if (event.pointerType === "mouse") {
      const rect = event.currentTarget.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      setTilt({ x: -py * lean * 2, y: px * lean * 2 });
    }

    const state = drag.current;
    if (!state) return;
    const dx = event.clientX - state.x;
    const dy = state.y - event.clientY;
    if (Math.abs(dx) + Math.abs(dy) > tapSlop) state.moved = true;
    if (!state.moved) return;
    set(state.start + Math.round((dx + dy) / dragPerStep), state.touch);
  };

  const handlePointerUp = () => {
    const state = drag.current;
    drag.current = null;
    setDragging(false);
    // A plain click steps forward, wrapping back to the start after the last step
    if (state && !state.moved) set(value === max ? 0 : value + 1, state.touch);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = {
      ArrowRight: value + 1,
      ArrowUp: value + 1,
      ArrowLeft: value - 1,
      ArrowDown: value - 1,
      PageUp: value + 2,
      PageDown: value - 2,
      Home: 0,
      End: max,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    set(moves[event.key]);
  };

  return (
    <div className={cn("relative grid shrink-0 place-items-center", className)} style={{ width: size, height: size }}>
      <svg aria-hidden viewBox="0 0 120 120" className="absolute inset-0 size-full overflow-visible">
        {/* Track and progress arc, both starting at 7:30 */}
        <g transform="rotate(135 60 60)">
          <circle
            cx="60"
            cy="60"
            r={arcRadius}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray={`${fixed(arcLength * (sweep / 360))} ${fixed(arcLength)}`}
            className="text-line-strong"
          />
          <circle
            cx="60"
            cy="60"
            r={arcRadius}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={`${fixed(arcLength * (sweep / 360) * (value / max))} ${fixed(arcLength)}`}
            className="text-action transition-[stroke-dasharray] duration-500 ease-settle"
          />
        </g>
        {/* Detent ticks; the current one is drawn longer and brighter */}
        {Array.from({ length: max + 1 }, (_, step) => {
          const radians = ((stepAngle(step, max) - 90) * Math.PI) / 180;
          const active = step === value;
          const inner = active ? tickRadius - 6 : tickRadius - 2.5;
          return (
            <line
              key={step}
              x1={fixed(60 + Math.cos(radians) * inner)}
              y1={fixed(60 + Math.sin(radians) * inner)}
              x2={fixed(60 + Math.cos(radians) * (tickRadius + 2.5))}
              y2={fixed(60 + Math.sin(radians) * (tickRadius + 2.5))}
              stroke="currentColor"
              strokeWidth={active ? 2.5 : 1.5}
              strokeLinecap="round"
              className={cn("transition-colors duration-200", active ? "text-fg" : "text-fg-3")}
            />
          );
        })}
      </svg>

      {/* Click targets on the ticks: jump straight to a step (keyboard users have the slider) */}
      {Array.from({ length: max + 1 }, (_, step) => {
        const radians = ((stepAngle(step, max) - 90) * Math.PI) / 180;
        return (
          <span
            key={step}
            aria-hidden
            onClick={() => set(step)}
            className="absolute size-6 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full"
            style={{
              left: `${fixed(50 + Math.cos(radians) * (tickRadius / 1.2))}%`,
              top: `${fixed(50 + Math.sin(radians) * (tickRadius / 1.2))}%`,
            }}
          />
        );
      })}

      {/* The glass body (perspective lives on this wrapper, the lean on the dome) */}
      <div className="relative size-[66%] [perspective:420px]">
        <div
          ref={body}
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-valuetext={valueText(value)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={() => setTilt({ x: 0, y: 0 })}
          onKeyDown={handleKeyDown}
          className={cn(
            "liquid-glass size-full cursor-grab touch-none rounded-full",
            "transition-[transform,scale] duration-300 ease-settle hover:scale-[1.04] active:scale-[0.97] active:cursor-grabbing",
            "focus-visible:outline-offset-8",
          )}
          style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
        >
          {/* Grooves and indicator: the only parts that turn with the value */}
          <div
            aria-hidden
            className={cn(
              "absolute inset-0 rounded-full",
              dragging ? "transition-[rotate] duration-150 ease-out" : "transition-[rotate] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
            )}
            style={{ rotate: `${angle}deg` }}
          >
            {/* Fine grooves around the rim, like a glass dial's grip */}
            <span className="absolute inset-[7%] rounded-full bg-[repeating-conic-gradient(rgb(255_255_255/0.16)_0deg_1.5deg,transparent_1.5deg_9deg)] [mask:radial-gradient(circle,transparent_62%,#000_64%,#000_96%,transparent_98%)]" />
            {/* The indicator: a glowing orange bead near the rim */}
            <span className="absolute top-[13%] left-1/2 size-[11%] -translate-x-1/2 rounded-full bg-action shadow-[0_0_10px_2px_color-mix(in_oklab,var(--action)_70%,transparent)]" />
          </div>
          {/* Fixed light: a specular highlight at the top left and a soft glow at the bottom */}
          <span aria-hidden className="pointer-events-none absolute inset-[6%] rounded-full bg-[radial-gradient(circle_at_30%_22%,rgb(255_255_255/0.55),rgb(255_255_255/0.08)_32%,transparent_55%)]" />
          <span aria-hidden className="pointer-events-none absolute inset-[6%] rounded-full bg-[radial-gradient(circle_at_70%_90%,rgb(255_255_255/0.14),transparent_45%)]" />
        </div>
      </div>
    </div>
  );
}
