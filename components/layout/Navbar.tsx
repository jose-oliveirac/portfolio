"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type NavbarProps = {
  links: readonly { href: string; label: string }[];
  navLabel: string;
  home: { href: string; label: string };
  hire: { href: string; label: string };
};

/** Pixels of scroll in one frame before the bar reacts (hides or comes back). */
const threshold = 6;

/**
 * A discreet navbar that adapts to the scroll:
 * - at the top of the page it is only text floating on the screen;
 * - once you scroll it condenses into a small glass pill;
 * - it slides away while you scroll down and comes back as soon as you scroll up;
 * - a marker glides under the link of the section you are reading;
 * - the orange hire key only joins it after the hero (which has its own) is gone.
 */
export function Navbar({ links, navLabel, home, hire }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [active, setActive] = useState("");
  const [marker, setMarker] = useState<{ left: number; width: number } | null>(null);
  const list = useRef<HTMLUListElement>(null);

  // Scroll: condensed look, hide on the way down, show on the way up
  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        setScrolled(y > 24);
        if (y < 120) setHidden(false);
        else if (y - lastY > threshold) setHidden(true);
        else if (lastY - y > threshold) setHidden(false);
        lastY = y;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Which section is in the middle of the screen, and whether the hero is gone
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("main section[id]");
    const spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(`#${entry.target.id}`);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((section) => spy.observe(section));

    const hero = document.getElementById("top");
    const heroWatch = new IntersectionObserver(([entry]) => setPastHero(!entry.isIntersecting), {
      rootMargin: "-80px 0px 0px 0px",
    });
    if (hero) heroWatch.observe(hero);
    return () => {
      spy.disconnect();
      heroWatch.disconnect();
    };
  }, []);

  // Place the marker under the active link (measured, so it glides between links of any width)
  useLayoutEffect(() => {
    const link = list.current?.querySelector<HTMLAnchorElement>(`a[href$="${active}"]`);
    setMarker(active && link ? { left: link.offsetLeft, width: link.offsetWidth } : null);
  }, [active, scrolled]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 flex justify-center px-3 pt-3 transition-[translate,opacity] duration-300 ease-settle",
        hidden ? "-translate-y-[120%] opacity-0" : "translate-y-0 opacity-100",
      )}
    >
      <div
        className={cn(
          "flex items-center gap-2 rounded-full border px-2 transition-[background-color,border-color,padding,box-shadow,backdrop-filter] duration-300 ease-settle sm:gap-4",
          scrolled
            ? "border-[var(--glass-border)] bg-glass py-1.5 shadow-[0_12px_32px_-16px_rgb(0_0_0/0.7)] backdrop-blur-md"
            : "border-transparent bg-transparent py-2.5",
        )}
      >
        <a
          href={home.href}
          aria-label={home.label}
          className="relative grid h-8 shrink-0 place-items-center pr-2 pl-1 font-sans text-base font-bold tracking-[-0.06em] text-fg"
        >
          {/* The favicon mark: JH and its dot, no background */}
          JH
          <span aria-hidden className="absolute top-1 right-0 size-1.5 rounded-full bg-[#8db0ff] dark:bg-[#8db0ff] [html:not(.dark)_&]:bg-[#2f6bff]" />
        </a>

        <nav aria-label={navLabel} className="hidden md:block">
          <ul ref={list} className="relative flex items-center">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={link.href.endsWith(active) && active ? "true" : undefined}
                  className={cn(
                    "block rounded-full px-3 py-2 font-legend text-[0.7rem] uppercase tracking-[0.12em] transition-colors",
                    link.href.endsWith(active) && active ? "text-fg" : "text-fg-3 hover:text-fg",
                  )}
                >
                  {link.label}
                </a>
              </li>
            ))}
            {/* Glides to the active section's link */}
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute bottom-0.5 h-px bg-action transition-[left,width,opacity] duration-500 ease-settle",
                marker ? "opacity-100" : "opacity-0",
              )}
              style={marker ? { left: marker.left + 12, width: marker.width - 24 } : undefined}
            />
          </ul>
        </nav>

        <a
          href={hire.href}
          tabIndex={pastHero ? undefined : -1}
          aria-hidden={pastHero ? undefined : true}
          className={cn(
            "overflow-hidden rounded-full bg-action font-legend text-[0.7rem] uppercase tracking-[0.12em] whitespace-nowrap text-[var(--c-key-action-legend)] transition-[max-width,padding,opacity] duration-300 ease-settle",
            pastHero ? "max-w-40 px-3.5 py-2 opacity-100" : "max-w-0 px-0 py-2 opacity-0",
          )}
        >
          {hire.label}
        </a>
      </div>
    </header>
  );
}
