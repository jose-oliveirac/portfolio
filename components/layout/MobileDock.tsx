"use client";

import { useEffect, useState } from "react";
import { Glyph, type GlyphName } from "@/components/instrument/Glyph";
import { cn } from "@/lib/utils";

type MobileDockProps = {
  links: { href: string; label: string; glyph: GlyphName }[];
  navLabel: string;
};

/**
 * The phone's navigation: a floating glass dock at the bottom of the screen, under the thumb.
 * - it rises in once the hero (which has its own controls) has scrolled away;
 * - each section is a glyph; the one you are reading grows into a lit pill with its name,
 *   so the dock always says where you are without crowding five labels into 375px;
 * - on wider screens the top navbar takes over and the dock is not rendered.
 */
export function MobileDock({ links, navLabel }: MobileDockProps) {
  const [active, setActive] = useState("");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const sections = links
      .map((link) => document.getElementById(link.href.split("#")[1]))
      .filter((section): section is HTMLElement => section !== null);
    const spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(`#${entry.target.id}`);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((section) => spy.observe(section));

    const hero = document.getElementById("top");
    const heroWatch = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting), {
      rootMargin: "0px 0px -40% 0px",
    });
    if (hero) heroWatch.observe(hero);
    return () => {
      spy.disconnect();
      heroWatch.disconnect();
    };
  }, [links]);

  return (
    <nav
      aria-label={navLabel}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-[translate,opacity] duration-500 ease-settle md:hidden",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[140%] opacity-0",
      )}
    >
      <ul className="liquid-glass flex items-center gap-1 rounded-full p-1.5 shadow-[0_16px_40px_-12px_rgb(0_0_0/0.8)]">
        {links.map((link) => {
          const current = active !== "" && link.href.endsWith(active);
          return (
            <li key={link.href}>
              <a
                href={link.href}
                tabIndex={visible ? undefined : -1}
                aria-label={link.label}
                aria-current={current ? "true" : undefined}
                className={cn(
                  "flex h-11 min-w-11 items-center justify-center rounded-full px-3 transition-[background-color,color,padding,gap] duration-500 ease-settle",
                  current ? "gap-2 bg-action pr-4 text-[var(--c-key-action-legend)]" : "gap-0 text-fg-2 active:bg-glass",
                )}
              >
                <Glyph name={link.glyph} className="size-4 shrink-0" />
                {/* The label unfolds only on the current section */}
                <span
                  aria-hidden
                  className={cn(
                    "grid font-legend text-[0.65rem] uppercase tracking-[0.1em] whitespace-nowrap transition-[grid-template-columns,opacity] duration-500 ease-settle",
                    current ? "grid-cols-[1fr] opacity-100" : "grid-cols-[0fr] opacity-0",
                  )}
                >
                  <span className="overflow-hidden">{link.label}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
