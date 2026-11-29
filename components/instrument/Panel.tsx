import { PixelReveal } from "@/components/scene/PixelReveal";
import { cn } from "@/lib/utils";

type PanelProps = {
  id: string;
  title: string;
  /** Short silkscreen code printed at the top right of the plate, e.g. "JH-01 / LOG" */
  code: string;
  children: React.ReactNode;
  className?: string;
  /** "glass": near-opaque reading panel (default). "liquid": clear liquid glass, the screen shows through */
  material?: "glass" | "liquid";
};

/**
 * A section of the page: a glass plate floating over the screen, with its title silkscreened
 * on it. The first time it scrolls in, it is built out of pixels (PixelReveal). Carries the
 * landmark and the anchor id.
 */
export function Panel({ id, title, code, children, className, material = "glass" }: PanelProps) {
  const headingId = `${id}-title`;
  return (
    <section id={id} aria-labelledby={headingId} className="scroll-mt-20 px-3 py-3 sm:px-6 lg:px-8">
      <PixelReveal
        className={cn(
          material === "liquid" ? "liquid-glass rounded-chassis" : "panel-glass",
          "mx-auto max-w-[90rem] p-4 sm:p-8 lg:p-12",
          className,
        )}
      >
        <div className="mb-6 flex items-baseline justify-between gap-6 border-b border-line pb-4 sm:mb-12">
          <h2 id={headingId} className="silkscreen font-legend text-2xl font-medium uppercase tracking-wide text-fg sm:text-4xl">
            {title}
          </h2>
          <span aria-hidden className="hidden font-legend text-legend uppercase text-fg-3 sm:inline">
            {code}
          </span>
        </div>
        {children}
      </PixelReveal>
    </section>
  );
}

/** A label/value pair printed like an instrument readout. */
export function Readout({
  label,
  value,
  className,
  style,
}: {
  label: string;
  value: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div className={cn("well rounded-key px-4 py-3", className)} style={style}>
      <dt className="font-legend text-legend uppercase text-fg-3">{label}</dt>
      <dd className="figures mt-1.5 font-legend text-sm text-fg">{value}</dd>
    </div>
  );
}

/** An engraved label (not a key: nothing to press). Used for technologies. */
export function Engraved({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-[6px] border border-line-strong px-2.5 py-1 font-legend text-[0.75rem] tracking-wide text-fg-2">
      {children}
    </span>
  );
}
