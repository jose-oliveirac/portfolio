import { locale as currentLocale } from "next/root-params";
import { HireKey } from "@/components/instrument/HireKey";
import { Caret, Typed, typedEnd } from "@/components/instrument/Typed";
import { KeyLink } from "@/components/instrument/Key";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { SceneKnob, SceneTitle } from "@/components/scene/SceneControls";
import { MotionToggle } from "@/components/ui/MotionToggle";
import { socials } from "@/data/socials";
import { getDictionary } from "@/lib/dictionaries";
import { email, resumeHref } from "@/lib/site";

/**
 * The first viewport has no frame: the page itself is the screen (SceneProvider draws it
 * behind everything). On top: the status line, the name, and the glass control column with
 * the section keys, the knob and the orange key.
 */
export async function Hero() {
  const dict = await getDictionary();
  const locale = await currentLocale();

  // The typing script, in ms after load: command, a beat, the name line by line, then the role
  const commandStart = 350;
  const commandSpeed = 75;
  const nameSpeed = 95;
  const first = typedEnd("whoami", commandStart, commandSpeed) + 380;
  const last = typedEnd("José", first, nameSpeed) + 160;
  const timing = {
    command: commandStart,
    commandSpeed,
    nameSpeed,
    first,
    last,
    nameDone: typedEnd("Henrique", last, nameSpeed),
    roleSpeed: 28,
  };
  const github = socials.find((social) => social.label === "GitHub");

  const sections = [
    { href: "#about", label: dict.nav.about, glyph: "circle" },
    { href: "#experience", label: dict.nav.experience, glyph: "square" },
    { href: "#projects", label: dict.nav.projects, glyph: "triangle" },
    { href: "#recommendations", label: dict.nav.recommendations, glyph: "diamond" },
    { href: "#contact", label: dict.nav.contact, glyph: "arrow-up-right" },
  ] as const;

  return (
    <section id="top" aria-labelledby="hero-name" className="plate-recede relative">
      {/*
        --hero-shift pushes the name left and the controls right, so the 3D owns the middle.
        It only uses the free space beside the 90rem plate (up to 9rem), so on laptops, where
        there is little or none, both columns keep at least the 4rem padding from the edges.
      */}
      <div className="mx-auto grid min-h-svh max-w-[90rem] grid-cols-[minmax(0,1fr)] gap-8 px-4 pt-20 pb-10 [--hero-shift:min(9rem,max(0rem,calc((100vw_-_90rem)/2)))] sm:px-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-center lg:gap-12 lg:px-16 lg:pt-20">
        {/* The name: discreet, at the far left, so the 3D in the middle is the focus */}
        <div className="flex min-h-[calc(100svh-7rem)] min-w-0 flex-col justify-end gap-10 lg:-ml-(--hero-shift) lg:min-h-0 lg:justify-center">
          <div className="[text-shadow:0_0_18px_var(--screen-bg),0_0_3px_var(--screen-bg)]">
            <SceneTitle>
              {/* Typed in like a terminal session: the command, the name it prints, then the role */}
              <p aria-hidden className="mb-4 font-legend text-sm text-fg-2">
                <span className="text-action-text">~/portfolio</span> <span className="text-fg-3">$</span>{" "}
                <Typed text="whoami" start={timing.command} speed={timing.commandSpeed} />
              </p>
              <h1
                id="hero-name"
                aria-label="José Henrique"
                className="font-legend text-[clamp(2.6rem,1.6rem+3.1vw,4.75rem)] leading-[0.95] font-medium tracking-[0.01em] text-fg uppercase"
              >
                <span className="block">
                  <Typed text="José" start={timing.first} speed={timing.nameSpeed} />
                </span>
                <span className="block">
                  <Typed text="Henrique" start={timing.last} speed={timing.nameSpeed} />
                  <Caret at={timing.nameDone} />
                </span>
              </h1>
              <p className="mt-3 font-legend text-legend uppercase text-fg-2">
                <span className="sr-only">{dict.hero.role}</span>
                <Typed text={dict.hero.role} start={timing.nameDone + 120} speed={timing.roleSpeed} />
              </p>
              <p className="mt-5 max-w-[44ch] text-base leading-relaxed text-fg-2 sm:text-lg">{dict.hero.tagline}</p>
            </SceneTitle>
          </div>
        </div>

        {/* Glass control column, pushed toward the right edge so the 3D owns the middle */}
        <div className="flex flex-col gap-4 lg:translate-x-(--hero-shift)">
          {/* Last on every screen: the dial and its screen come first, the call to action closes */}
          <div className="order-last">
            <HireKey
              labels={{ hire: dict.hero.hire, resume: dict.hero.hireResume, project: dict.hero.hireProject }}
              resumeHref={resumeHref}
              email={email}
            />
          </div>
          <SceneKnob
            label={dict.hero.knob}
            hint={dict.hero.knobHint}
            touchHint={dict.hero.knobHintTouch}
            previous={dict.hero.previous}
            next={dict.hero.next}
          />
          <nav aria-label={dict.nav.label} className="hidden md:block">
            <ul className="grid grid-cols-2 gap-3">
              {sections.map((section) => (
                <li key={section.href}>
                  <KeyLink href={section.href} legend={section.label} glyph={section.glyph} variant="glass" className="w-full" />
                </li>
              ))}
              <li>
                <KeyLink href={resumeHref} download legend={dict.nav.resume} glyph="arrow-down" variant="glass" className="w-full" />
              </li>
            </ul>
          </nav>
          <div className="grid grid-cols-2 gap-3">
            <LanguageSwitcher label={dict.nav.language} className="w-full" />
            <MotionToggle label={dict.nav.motion} legend={dict.nav.motionLegend} className="w-full" />
            {github && (
              <KeyLink
                href={github.href}
                target="_blank"
                rel="noopener noreferrer"
                legend="GitHub"
                glyph="arrow-up-right"
                variant="glass"
                className="w-full"
              />
            )}
            {/* The same portfolio as plain text, for anyone who just wants the facts */}
            <KeyLink
              href={`/${locale}/simple`}
              aria-label={dict.simple.keyLabel}
              legend={dict.simple.key}
              glyph="square"
              variant="glass"
              className="w-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
