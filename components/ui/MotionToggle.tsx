"use client";

import { KeyButton } from "@/components/instrument/Key";
import { setMotionAllowed, useMotionAllowed } from "@/lib/motion";

type MotionToggleProps = {
  /** Accessible name, e.g. "Animations" */
  label: string;
  /** Legend printed on the cap */
  legend: string;
  className?: string;
};

/**
 * A latching key that turns the site's animations on or off. It starts from the OS
 * "reduce motion" setting; pressing it overrides that for this visitor. Latched down = on.
 */
export function MotionToggle({ label, legend, className }: MotionToggleProps) {
  const allowed = useMotionAllowed();

  return (
    <KeyButton
      legend={legend}
      glyph="triangle"
      variant="glass"
      aria-label={label}
      aria-pressed={allowed}
      pressed={allowed}
      onClick={() => setMotionAllowed(!allowed)}
      className={className}
    />
  );
}
