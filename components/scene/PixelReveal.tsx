"use client";

import { useEffect, useRef } from "react";
import { useMotionAllowed } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Size of one block, in CSS pixels. */
const block = 14;
/** How long the whole panel takes to build. */
const duration = 650;
/** How long a block flashes (lit phosphor) before it resolves into the content. */
const flash = 70;

type PixelRevealProps = {
  children: React.ReactNode;
  className?: string;
};

/**
 * Builds a panel out of pixels the first time it scrolls into view: it starts covered by
 * blocks of screen color, and the blocks resolve in a fast, mostly top-to-bottom scatter,
 * each one flashing for an instant as it lands, like the screen drawing the panel.
 *
 * The content is always in the DOM and readable underneath; only a decorative canvas covers
 * it. Panels already on screen when the page loads, and visitors with motion off, get no
 * animation at all.
 */
export function PixelReveal({ children, className }: PixelRevealProps) {
  const host = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLCanvasElement>(null);
  const motion = useMotionAllowed();

  useEffect(() => {
    const element = host.current;
    const canvas = cover.current;
    const context = canvas?.getContext("2d");
    if (!motion || !element || !canvas || !context) return;

    // Already visible (page reloaded mid-scroll): leave it alone
    const start = element.getBoundingClientRect();
    if (start.top < window.innerHeight && start.bottom > 0) return;

    const styles = getComputedStyle(document.documentElement);
    const ground = styles.getPropertyValue("--screen-bg").trim() || "#090b0c";
    const lit = styles.getPropertyValue("--screen-ink").trim() || "#ece8dd";

    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = element.offsetWidth;
    const height = element.offsetHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const columns = Math.ceil(width / block);
    const rows = Math.ceil(height / block);
    // When each block resolves: mostly by row (top first), scattered by randomness
    const times = new Float32Array(columns * rows);
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        times[row * columns + column] = ((row / rows) * 0.45 + Math.random() * 0.55) * (duration - flash);
      }
    }

    const draw = (elapsed: number) => {
      context.clearRect(0, 0, width, height);
      for (let index = 0; index < times.length; index++) {
        const at = times[index];
        if (elapsed >= at + flash) continue; // resolved: the content shows here
        context.fillStyle = elapsed >= at ? lit : ground;
        context.globalAlpha = elapsed >= at ? 0.55 : 1;
        const column = index % columns;
        const row = (index - column) / columns;
        context.fillRect(column * block, row * block, block, block);
      }
      context.globalAlpha = 1;
    };

    // Covered until the panel enters the viewport
    draw(-1);
    canvas.style.visibility = "visible";

    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const began = performance.now();
        const step = (now: number) => {
          const elapsed = now - began;
          draw(elapsed);
          if (elapsed < duration) frame = requestAnimationFrame(step);
          else canvas.style.visibility = "hidden";
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.12 },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      canvas.style.visibility = "hidden";
    };
  }, [motion]);

  return (
    <div ref={host} className={cn("relative", className)}>
      {children}
      <canvas
        ref={cover}
        aria-hidden
        className="pointer-events-none invisible absolute inset-0 z-20 size-full rounded-[inherit]"
      />
    </div>
  );
}
