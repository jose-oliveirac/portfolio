/**
 * Silkscreened corner glyphs printed on keycaps, drawn as SVG in one 1.5px stroke.
 * Purely decorative: the key's text legend always carries the meaning.
 */
export type GlyphName =
  | "circle"
  | "square"
  | "triangle"
  | "diamond"
  | "arrow-down"
  | "chevron-left"
  | "chevron-right"
  | "arrow-up-right"
  | "half"
  | "globe"
  | "copy"
  | "check";

const paths: Record<GlyphName, React.ReactNode> = {
  circle: <circle cx="8" cy="8" r="4.5" />,
  square: <rect x="3.75" y="3.75" width="8.5" height="8.5" />,
  triangle: <path d="M8 3.5 12.5 12h-9z" />,
  diamond: <path d="M8 2.75 13.25 8 8 13.25 2.75 8z" />,
  "arrow-down": <path d="M8 3v9.5M4 8.75 8 12.5l4-3.75" />,
  "chevron-left": <path d="M10 3.5 5.5 8l4.5 4.5" />,
  "chevron-right": <path d="M6 3.5 10.5 8 6 12.5" />,
  "arrow-up-right": <path d="M5 11 11 5M6 5h5v5" />,
  half: (
    <>
      <circle cx="8" cy="8" r="4.5" />
      <path d="M8 3.5a4.5 4.5 0 0 1 0 9z" fill="currentColor" />
    </>
  ),
  globe: (
    <>
      <circle cx="8" cy="8" r="5" />
      <path d="M3 8h10M8 3c1.6 1.4 2.4 3.1 2.4 5S9.6 11.6 8 13M8 3C6.4 4.4 5.6 6.1 5.6 8S6.4 11.6 8 13" />
    </>
  ),
  copy: (
    <>
      <rect x="5.5" y="5.5" width="7" height="7" />
      <path d="M3.5 10.5v-7h7" />
    </>
  ),
  check: <path d="m3.5 8.5 3 3 6-7" />,
};

export function Glyph({ name, className }: { name: GlyphName; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      className={className}
    >
      {paths[name]}
    </svg>
  );
}
