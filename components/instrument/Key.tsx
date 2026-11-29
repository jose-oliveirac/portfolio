import { cn } from "@/lib/utils";
import { Glyph, type GlyphName } from "./Glyph";

type Variant = "default" | "alt" | "action" | "glass";

const variants: Record<Variant, string> = {
  default: "",
  alt: "keycap-alt",
  action: "keycap-action",
  glass: "keycap-glass",
};

type KeyFaceProps = {
  /** Printed legend: short, uppercase on the cap */
  legend: React.ReactNode;
  /** Small glyph silkscreened in the corner */
  glyph?: GlyphName;
};

/** What is printed on a cap: the glyph top right, the legend bottom left. */
function KeyFace({ legend, glyph }: KeyFaceProps) {
  return (
    <>
      {glyph && <Glyph name={glyph} className="absolute top-2.5 right-2.5 size-3.5 opacity-70" />}
      <span className="font-legend text-legend uppercase">{legend}</span>
    </>
  );
}

const base =
  "keycap inline-flex min-h-14 select-none items-end justify-start px-3 pb-2.5 pt-7 text-left touch-manipulation";

type KeyLinkProps = Omit<React.ComponentProps<"a">, "children"> &
  KeyFaceProps & { variant?: Variant };

/** A keycap that navigates (section links, downloads, external profiles). */
export function KeyLink({ legend, glyph, variant = "default", className, ...props }: KeyLinkProps) {
  return (
    <a className={cn(base, variants[variant], className)} {...props}>
      <KeyFace legend={legend} glyph={glyph} />
    </a>
  );
}

type KeyButtonProps = Omit<React.ComponentProps<"button">, "children"> &
  KeyFaceProps & { variant?: Variant; pressed?: boolean };

/** A keycap that acts in place (toggles, copy, disclosure). `pressed` keeps it latched down. */
export function KeyButton({
  legend,
  glyph,
  variant = "default",
  pressed,
  className,
  type = "button",
  ...props
}: KeyButtonProps) {
  return (
    <button
      type={type}
      data-pressed={pressed ? "true" : undefined}
      className={cn(base, variants[variant], "cursor-pointer", className)}
      {...props}
    >
      <KeyFace legend={legend} glyph={glyph} />
    </button>
  );
}
