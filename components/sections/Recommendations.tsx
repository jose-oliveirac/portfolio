import { locale } from "next/root-params";
import { KeyLink } from "@/components/instrument/Key";
import { Panel } from "@/components/instrument/Panel";
import { recommendations } from "@/data/recommendations";
import { getDictionary } from "@/lib/dictionaries";

/** Turns "2026-11-24" into "nov. de 2026" (pt) or "Nov 2026" (en). */
function formatDate(value: string, lang: "pt" | "en") {
  const [year, month] = value.split("-").map(Number);
  return new Intl.DateTimeFormat(lang === "pt" ? "pt-BR" : "en-US", { month: "short", year: "numeric" }).format(
    new Date(year, month - 1),
  );
}

/** What colleagues say, as a field report: the author on a readout strip, the words in full. */
export async function Recommendations() {
  const dict = await getDictionary();
  const lang = (await locale()) === "en" ? "en" : "pt";

  return (
    <Panel id="recommendations" title={dict.recommendations.title} code="JH-01 / REF">
      <ul className="space-y-10">
        {recommendations.map((item) => (
          <li key={item.author + item.date}>
            <figure className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12">
              <figcaption className="well self-start rounded-key px-4 py-4">
                <p className="font-semibold text-fg">{item.author}</p>
                <p className="mt-1 text-sm text-fg-2">{item.headline}</p>
                <p className="figures mt-3 font-legend text-legend uppercase text-fg-3">
                  {item.relation[lang]} · {formatDate(item.date, lang)}
                </p>
                <p className="mt-1 font-legend text-legend uppercase text-fg-3">{dict.recommendations.source}</p>
              </figcaption>

              <div className="min-w-0">
                <blockquote className="max-w-[60ch] text-xl leading-relaxed text-fg sm:text-2xl">
                  <p>“{item.quote[lang]}”</p>
                </blockquote>
                {lang === "en" && dict.recommendations.translated && (
                  <p className="mt-4 font-legend text-legend uppercase text-fg-3">{dict.recommendations.translated}</p>
                )}
                <KeyLink
                  href={item.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  legend={dict.recommendations.seeOnLinkedIn}
                  glyph="arrow-up-right"
                  variant="alt"
                  className="mt-8 min-w-48"
                />
              </div>
            </figure>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
