"use client";

import Image, { type StaticImageData } from "next/image";
import { useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { KeyLink } from "./Key";
import { Engraved } from "./Panel";

export type SequencerProject = {
  title: string;
  description: string;
  stack: string[];
  image?: StaticImageData;
  repo?: string;
  live?: string;
  badges: string[];
};

type SequencerProps = {
  projects: SequencerProject[];
  labels: { select: string; code: string; live: string; stack: string; noImage: string };
};

/**
 * Projects as a step sequencer: a row of numbered step keys, one lit at a time, and a
 * screen that loads the chosen project with a scan. It is an ARIA tabs widget: arrow keys
 * move between steps, Home/End jump to the ends.
 */
export function Sequencer({ projects, labels }: SequencerProps) {
  const [active, setActive] = useState(0);
  const baseId = useId();
  const steps = useRef<(HTMLButtonElement | null)[]>([]);
  // Phones: the steps are one sideways-scrolling rail, and a swipe on the screenshot changes step
  const rail = useRef<HTMLDivElement>(null);
  const swipe = useRef<number | null>(null);
  const project = projects[active];

  /** Lights a step and brings it into view inside the rail (never scrolls the page itself). */
  const select = (index: number, focus = true) => {
    setActive(index);
    const step = steps.current[index];
    if (!step) return;
    if (focus) step.focus({ preventScroll: true });
    const strip = rail.current;
    if (strip && strip.scrollWidth > strip.clientWidth) {
      strip.scrollTo({ left: step.offsetLeft - strip.offsetLeft - 16, behavior: "smooth" });
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const last = projects.length - 1;
    const moves: Record<string, number> = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowDown: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      ArrowUp: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    select(moves[event.key]);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
      <div
        role="tablist"
        aria-label={labels.select}
        aria-orientation="vertical"
        onKeyDown={handleKeyDown}
        ref={rail}
        className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-1 lg:self-start"
      >
        {projects.map((item, index) => {
          const selected = index === active;
          return (
            <button
              key={item.title}
              ref={(element) => {
                steps.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${index}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              tabIndex={selected ? 0 : -1}
              data-pressed={selected ? "true" : undefined}
             
              onClick={() => select(index)}
              className={cn(
                "flex min-h-14 shrink-0 snap-start cursor-pointer items-center gap-3 px-3 py-3 text-left",
                // The lit step is the solid orange key; the others are liquid-glass keys
                selected
                  ? "keycap keycap-action"
                  : "liquid-glass rounded-key text-fg transition-[translate] duration-75 active:translate-y-[3px]",
              )}
            >
              <span className="figures font-legend text-legend">{String(index + 1).padStart(2, "0")}</span>
              <span className="min-w-0 font-legend text-legend whitespace-nowrap uppercase sm:whitespace-normal sm:[overflow-wrap:anywhere]">{item.title}</span>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={`${baseId}-tab-${active}`}
        className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]"
      >
        <div
          className="well relative aspect-16/10 touch-pan-y overflow-hidden rounded-screen bg-glass"
          onTouchStart={(event) => {
            swipe.current = event.touches.length === 1 ? event.touches[0].clientX : null;
          }}
          onTouchEnd={(event) => {
            if (swipe.current === null) return;
            const dx = event.changedTouches[0].clientX - swipe.current;
            swipe.current = null;
            if (Math.abs(dx) < 48) return;
            const last = projects.length - 1;
            select(dx < 0 ? (active === last ? 0 : active + 1) : active === 0 ? last : active - 1, false);
          }}
        >
          {project.image ? (
            <Image
              key={project.title}
              src={project.image}
              alt={project.title}
              fill
              sizes="(min-width: 1280px) 50vw, (min-width: 1024px) 60vw, 100vw"
              className="animate-scan-in object-cover object-left-top"
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center p-6 text-center font-legend text-legend uppercase text-phosphor-dim">
              {labels.noImage}
            </div>
          )}
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h3 className="text-2xl font-semibold tracking-tight text-fg sm:text-3xl">{project.title}</h3>
            {project.badges.map((badge) => (
              <span
                key={badge}
                className="rounded-[6px] border border-action-text px-2 py-0.5 font-legend text-[0.75rem] uppercase tracking-wide text-action-text"
              >
                {badge}
              </span>
            ))}
          </div>
          <p className="mt-4 max-w-[62ch] leading-relaxed text-fg-2">{project.description}</p>

          <h4 className="mt-6 mb-3 font-legend text-legend uppercase text-fg-3">{labels.stack}</h4>
          <ul className="flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <li key={tech}>
                <Engraved>{tech}</Engraved>
              </li>
            ))}
          </ul>

          {(project.live || project.repo) && (
            <div className="mt-7 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
              {project.live && (
                <KeyLink
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  legend={labels.live}
                  glyph="arrow-up-right"
                  variant="glass"
                  aria-label={`${labels.live}: ${project.title}`}
                  className="sm:min-w-36"
                />
              )}
              {project.repo && (
                <KeyLink
                  href={project.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  legend={labels.code}
                  glyph="square"
                  variant="glass"
                  aria-label={`${labels.code}: ${project.title}`}
                  className="sm:min-w-36"
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
