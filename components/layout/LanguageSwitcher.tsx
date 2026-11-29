import { locale } from "next/root-params";
import { KeyLink } from "@/components/instrument/Key";

type LanguageSwitcherProps = {
  /** Accessible name, e.g. "View in English" */
  label: string;
  /** Path after the locale, to stay on the same page (e.g. "/design-system") */
  path?: string;
  className?: string;
};

/** A key that opens the same page in the other language: on /pt it reads "EN", on /en "PT". */
export async function LanguageSwitcher({ label, path = "", className }: LanguageSwitcherProps) {
  const current = await locale();
  const other = current === "pt" ? "en" : "pt";

  return (
    <KeyLink
      href={`/${other}${path}`}
      hrefLang={other === "pt" ? "pt-BR" : "en"}
      aria-label={label}
      legend={other}
      glyph="globe"
      variant="glass"
      className={className}
    />
  );
}
