import { cn } from "@/lib/utils";

type TypedProps = {
  text: string;
  /** When the first character appears, in ms after the page loads */
  start: number;
  /** Time per character, in ms */
  speed: number;
  className?: string;
};

/** When a typed line finishes, in ms: handy to chain the next line after it. */
export const typedEnd = (text: string, start: number, speed: number) => start + Array.from(text).length * speed;

/**
 * Text that types itself out, character by character, with the caret riding along
 * (globals.css: .type-char, .type-caret). Pure CSS, so it renders on the server and the full
 * text is in the page from the start; with motion off (--motion: 0) every delay collapses to
 * zero and it simply appears. Screen readers get the text once, via the parent's label.
 */
export function Typed({ text, start, speed, className }: TypedProps) {
  return (
    <span aria-hidden className={cn("whitespace-pre-wrap", className)}>
      {Array.from(text).map((char, index) => (
        <span
          key={index}
          className="type-char"
          style={{ "--at": `${start + index * speed}ms`, "--step": `${speed}ms` } as React.CSSProperties}
        >
          {char}
        </span>
      ))}
    </span>
  );
}

/** A caret that starts blinking at `at` ms and keeps blinking (the line is "waiting for input"). */
export function Caret({ at, className }: { at: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("type-caret", className)}
      style={{ "--at": `${at}ms` } as React.CSSProperties}
    />
  );
}
