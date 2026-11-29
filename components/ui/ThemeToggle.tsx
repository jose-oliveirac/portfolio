"use client";

import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { KeyButton } from "@/components/instrument/Key";

type ThemeToggleProps = {
  /** Accessible name, e.g. "Toggle light and dark theme" */
  label: string;
  /** Legend printed on the cap */
  legend: string;
  className?: string;
};

/**
 * A key that switches between the charcoal and the bone instrument. The page cross-fades
 * with the View Transitions API where the browser supports it.
 */
export function ThemeToggle({ label, legend, className }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();

  const toggleTheme = () => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    if (!document.startViewTransition) {
      setTheme(next);
      return;
    }
    document.startViewTransition(() => {
      flushSync(() => setTheme(next));
    });
  };

  return (
    <KeyButton
      legend={legend}
      glyph="half"
      variant="glass"
      aria-label={label}
      onClick={toggleTheme}
      className={className}
    />
  );
}
