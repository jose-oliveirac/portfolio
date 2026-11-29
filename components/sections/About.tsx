import Image from "next/image";
import photo from "@/public/foto-jose-henrique.jpg";
import { Engraved, Panel, Readout } from "@/components/instrument/Panel";
import { stack } from "@/data/stack";
import { getDictionary } from "@/lib/dictionaries";

/** The unit's spec plate: photo in a recessed well, readouts, the bio and the technologies. */
export async function About() {
  const dict = await getDictionary();

  return (
    <Panel id="about" title={dict.about.title} code="JH-01 / UNIT">
      <div className="grid gap-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-12">
        {/* The photo starts in black and white; scrolling to it slides its color in, left to right */}
        <div className="well self-start overflow-clip rounded-screen p-2">
          <div className="relative overflow-clip rounded-[10px]">
            <Image
              src={photo}
              alt="José Henrique"
              sizes="(min-width: 1024px) 288px, (min-width: 640px) 50vw, 100vw"
              quality={90}
              placeholder="blur"
              className="aspect-square w-full object-cover grayscale"
            />
            <div aria-hidden className="color-reveal absolute inset-0">
              <Image
                src={photo}
                alt=""
                sizes="(min-width: 1024px) 288px, (min-width: 640px) 50vw, 100vw"
                quality={90}
                className="size-full object-cover"
              />
            </div>
            <span aria-hidden className="color-reveal-edge pointer-events-none absolute inset-y-0 left-full w-0.5 -translate-x-1/2 bg-white/85 opacity-0 shadow-[0_0_14px_3px_rgb(255_255_255/0.35)]" />
          </div>
        </div>

        <div className="min-w-0">
          <dl className="grid gap-3 sm:grid-cols-3">
            <Readout label={dict.about.location} value={dict.about.locationValue} />
            <Readout label={dict.about.study} value={dict.about.studyValue} />
            <Readout label={dict.about.focus} value={dict.about.focusValue} />
          </dl>

          <div className="mt-8 max-w-[68ch] space-y-5 text-lg leading-relaxed text-fg-2 [&>p:first-child]:text-fg">
            {dict.about.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <h3 className="mt-10 mb-4 font-legend text-legend uppercase text-fg-3">{dict.about.stackTitle}</h3>
          <ul className="flex flex-wrap gap-2">
            {stack.map((tech) => (
              <li key={tech}>
                <Engraved>{tech}</Engraved>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Panel>
  );
}
