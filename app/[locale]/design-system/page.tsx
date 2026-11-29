import type { Metadata } from "next";
import Link from "next/link";
import { locale } from "next/root-params";
import tokens from "@/design-system/tokens.json";
import { KeyButton, KeyLink } from "@/components/instrument/Key";
import { Engraved, Panel, Readout } from "@/components/instrument/Panel";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { getDictionary } from "@/lib/dictionaries";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: `${dict.designSystem.title} | José Henrique` };
}

type TokenNode = { $value?: unknown; $description?: string } & Record<string, unknown>;

/** Flattens a token group into [path, token] pairs (same walk as scripts/build-tokens.mjs). */
function flatten(node: Record<string, unknown>, path: string[] = []): [string[], TokenNode][] {
  return Object.entries(node).flatMap(([key, value]) => {
    if (key.startsWith("$") || !value || typeof value !== "object") return [];
    const token = value as TokenNode;
    return "$value" in token ? [[[...path, key], token]] : flatten(token, [...path, key]);
  });
}

const printValue = (value: unknown) => {
  if (Array.isArray(value)) return typeof value[0] === "number" ? `cubic-bezier(${value.join(", ")})` : value.join(", ");
  if (value && typeof value === "object" && "unit" in value) {
    const dimension = value as { value: number; unit: string };
    return `${dimension.value}${dimension.unit}`;
  }
  return String(value);
};

/** The system documented by itself: every value on this page is read from design-system/tokens.json. */
export default async function DesignSystemPage() {
  const dict = await getDictionary();
  const ds = dict.designSystem;
  const current = await locale();

  const colors = flatten(tokens.primitive.color);
  const semantic = flatten(tokens.semantic.dark);
  const spaces = flatten(tokens.primitive.space);
  const durations = flatten(tokens.primitive.duration);
  const easings = flatten(tokens.primitive.easing);

  return (
    <main id="main" tabIndex={-1} className="flex-1 pb-6 outline-none">
      <section id="top" aria-labelledby="ds-title" className="px-3 pt-3 sm:px-6 sm:pt-6 lg:px-8">
        <div className="chassis mx-auto grid max-w-[90rem] gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:p-12">
          <div>
            <h1 id="ds-title" className="font-legend text-3xl font-medium uppercase sm:text-5xl">
              {ds.title}
            </h1>
            <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-fg-2">{ds.intro}</p>
          </div>
          <div className="grid grid-cols-2 content-start gap-3">
            <Link href={`/${current}`} className="keycap keycap-action col-span-2 px-3 pt-7 pb-2.5 font-legend text-legend uppercase">
              {ds.back}
            </Link>
            <LanguageSwitcher label={dict.nav.language} path="/design-system" className="w-full" />
            <ThemeToggle label={dict.nav.theme} legend={dict.nav.themeLegend} className="w-full" />
          </div>
        </div>
      </section>

      <Panel id="tiers" title={ds.tiers} code="DTCG 2025.10">
        <ol className="grid gap-3 lg:grid-cols-3">
          {[ds.tierPrimitive, ds.tierSemantic, ds.tierComponent].map((tier, index) => (
            <li key={tier} className="well rounded-key p-5">
              <p className="figures font-legend text-legend uppercase text-fg-3">{index + 1}</p>
              <p className="mt-2 leading-relaxed text-fg">{tier}</p>
            </li>
          ))}
        </ol>
      </Panel>

      <Panel id="color" title={ds.color} code={`${colors.length} + ${semantic.length}`}>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {colors.map(([path, token]) => (
            <li key={path.join(".")} className="well rounded-key p-2">
              <span
                aria-hidden
                className="block h-16 rounded-[6px] border border-line"
                style={{ backgroundColor: String(token.$value) }}
              />
              <p className="mt-2 font-legend text-[0.75rem] text-fg">{path.join("-")}</p>
              <p className="figures font-legend text-[0.75rem] text-fg-3 uppercase">{String(token.$value)}</p>
            </li>
          ))}
        </ul>

        <div className="mt-10 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <caption className="mb-3 text-left font-legend text-legend uppercase text-fg-3">semantic (current theme)</caption>
            <thead className="font-legend text-legend uppercase text-fg-3">
              <tr>
                <th scope="col" className="py-2 pr-4">Token</th>
                <th scope="col" className="py-2 pr-4">Dark</th>
                <th scope="col" className="py-2 pr-4">Light</th>
                <th scope="col" className="py-2">Swatch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line font-legend text-[0.8rem]">
              {semantic.map(([path, token]) => {
                const name = path.join("-");
                const light = (tokens.semantic.light as unknown as Record<string, TokenNode>)[name]?.$value;
                return (
                  <tr key={name}>
                    <th scope="row" className="py-2.5 pr-4 font-normal text-fg">--{name}</th>
                    <td className="py-2.5 pr-4 text-fg-2">{String(token.$value)}</td>
                    <td className="py-2.5 pr-4 text-fg-2">{String(light)}</td>
                    <td className="py-2.5">
                      <span aria-hidden className="block h-6 w-16 rounded-[4px] border border-line" style={{ background: `var(--${name})` }} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel id="type" title={ds.type} code="LEGEND / TEXT">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="well rounded-screen p-6">
            <p className="font-legend text-legend uppercase text-fg-3">Martian Mono · display</p>
            <p className="mt-4 font-legend text-display font-medium uppercase">JH-01</p>
            <p className="mt-6 font-legend text-legend uppercase text-fg-3">Martian Mono · legend 12px / +0.12em</p>
            <p className="mt-2 font-legend text-legend uppercase">{dict.hero.hire} · {dict.nav.resume} · 01/05</p>
          </div>
          <div className="well rounded-screen p-6">
            <p className="font-legend text-legend uppercase text-fg-3">Geist · text</p>
            <p className="mt-4 text-3xl font-semibold tracking-tight">{ds.pangram}</p>
            <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-fg-2">{dict.hero.tagline}</p>
          </div>
        </div>
      </Panel>

      <Panel id="space" title={ds.space} code="4PX BASE">
        <ul className="space-y-3">
          {spaces.map(([path, token]) => (
            <li key={path.join(".")} className="grid grid-cols-[5rem_6rem_1fr] items-center gap-4 font-legend text-[0.8rem]">
              <span className="text-fg">space-{path.at(-1)}</span>
              <span className="figures text-fg-3">{printValue(token.$value)}</span>
              <span aria-hidden className="h-3 rounded-[3px] bg-fg-3" style={{ width: printValue(token.$value) }} />
            </li>
          ))}
        </ul>
      </Panel>

      <Panel id="motion" title={ds.motion} code="PRODUCTIVE / EXPRESSIVE">
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[...durations.map((entry) => ["duration", entry] as const), ...easings.map((entry) => ["easing", entry] as const)].map(([group, [path, token]]) => (
            <Readout
              key={`${group}-${path.join(".")}`}
              label={`${group}-${path.at(-1)}`}
              value={
                <>
                  {printValue(token.$value)}
                  {token.$description && <span className="mt-1 block text-fg-3">{token.$description}</span>}
                </>
              }
            />
          ))}
        </dl>
      </Panel>

      <Panel id="components" title={ds.components} code="KEY / READOUT">
        <h3 className="mb-4 font-legend text-legend uppercase text-fg-3">{ds.keyStates}</h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <KeyButton legend={ds.rest} glyph="circle" />
          <KeyButton legend={ds.pressed} glyph="square" pressed />
          <KeyButton legend={ds.disabled} glyph="triangle" aria-disabled="true" />
          <KeyButton legend="Alt" glyph="diamond" variant="alt" />
          <KeyButton legend={dict.hero.hire} glyph="circle" variant="action" />
          <KeyLink href="#top" legend="Link" glyph="arrow-up-right" />
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          <div>
            <h3 className="mb-4 font-legend text-legend uppercase text-fg-3">{ds.readouts}</h3>
            <dl className="grid gap-3 sm:grid-cols-2">
              <Readout label={dict.about.location} value={dict.about.locationValue} />
              <Readout label={dict.about.focus} value={dict.about.focusValue} />
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <Engraved>React</Engraved>
              <Engraved>TypeScript</Engraved>
              <Engraved>Next.js</Engraved>
            </div>
          </div>
        </div>
      </Panel>
    </main>
  );
}
