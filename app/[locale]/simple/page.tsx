import type { Metadata } from "next";
import Link from "next/link";
import { locale } from "next/root-params";
import { experiences } from "@/data/experience";
import { projects } from "@/data/projects";
import { recommendations } from "@/data/recommendations";
import { socials } from "@/data/socials";
import { formatMonth } from "@/lib/date";
import { getDictionary } from "@/lib/dictionaries";
import { email, resumeHref } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  const current = await locale();
  return {
    title: `José Henrique · ${dict.simple.title}`,
    description: dict.hero.tagline,
    alternates: {
      canonical: `/${current}/simple`,
      languages: { "pt-BR": "/pt/simple", en: "/en/simple" },
    },
  };
}

/** First sentence of a description: the simple version keeps one line per project. */
const firstSentence = (text: string) => text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;

/** A labelled block: the label sits in a narrow left column on wider screens, above on phones. */
function Block({ label, children, delay }: { label: string; children: React.ReactNode; delay: number }) {
  return (
    <section
      aria-label={label}
      className="simple-in grid gap-3 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-8"
      style={{ "--at": `${delay}ms` } as React.CSSProperties}
    >
      <h2 className="text-fg-3">{label}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

const link =
  "text-fg underline decoration-line-strong decoration-1 underline-offset-4 transition-colors hover:decoration-fg focus-visible:decoration-fg";

/**
 * The simple version: the same facts as the full site, as plain text on one quiet column,
 * in the spirit of paco.me. No 3D, no keys, no star field; it loads instantly and reads well
 * on any screen, for anyone who just wants the information.
 */
export default async function SimplePage() {
  const dict = await getDictionary();
  const lang = (await locale()) === "en" ? "en" : "pt";
  const other = lang === "pt" ? "en" : "pt";
  const linkedin = socials.find((social) => social.label === "LinkedIn");
  const github = socials.find((social) => social.label === "GitHub");
  const recommendation = recommendations[0];

  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[42rem] flex-1 px-6 py-16 text-[0.9375rem] leading-relaxed outline-none sm:py-24">
      <div className="simple-in mb-16 flex items-center justify-between gap-4 text-sm text-fg-3" style={{ "--at": "0ms" } as React.CSSProperties}>
        <Link href={`/${lang}`} className="transition-colors hover:text-fg focus-visible:text-fg">
          ← {dict.simple.full}
        </Link>
        <Link href={`/${other}/simple`} hrefLang={other === "pt" ? "pt-BR" : "en"} lang={other === "pt" ? "pt-BR" : "en"} className="transition-colors hover:text-fg focus-visible:text-fg">
          {dict.simple.otherLanguage}
        </Link>
      </div>

      <header className="simple-in mb-16" style={{ "--at": "60ms" } as React.CSSProperties}>
        <h1 className="font-medium text-fg">José Henrique</h1>
        <p className="text-fg-3">{dict.hero.role}</p>
        <p className="mt-6 text-fg-2">{dict.hero.tagline}</p>
        <p className="mt-4 text-fg-2">{dict.about.paragraphs[1]}</p>
      </header>

      <div className="flex flex-col gap-14">
        <Block label={dict.nav.experience} delay={120}>
          <ul className="flex flex-col gap-5">
            {experiences.map((job) => (
              <li key={job.company + job.start}>
                <p className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className="text-fg">{job.role[lang]}</span>
                  <span className="text-sm text-fg-3 tabular-nums">
                    {formatMonth(job.start, lang)}
                    {job.end !== job.start && <> – {job.end ? formatMonth(job.end, lang) : dict.experience.present}</>}
                  </span>
                </p>
                <p className="text-fg-3">{job.company}</p>
              </li>
            ))}
          </ul>
        </Block>

        <Block label={dict.nav.projects} delay={180}>
          <ul className="flex flex-col gap-5">
            {projects.map((project) => {
              const href = project.live ?? project.repo;
              return (
                <li key={project.title}>
                  <p className="text-fg">
                    {href ? (
                      <a href={href} target="_blank" rel="noopener noreferrer" className={link}>
                        {project.title}
                      </a>
                    ) : (
                      project.title
                    )}
                    {project.inProgress && <span className="ml-2 text-sm text-fg-3">· {dict.projects.inProgress}</span>}
                  </p>
                  <p className="text-fg-2">{firstSentence(project.description[lang])}</p>
                  <p className="text-sm text-fg-3">{project.stack.join(" · ")}</p>
                </li>
              );
            })}
          </ul>
        </Block>

        {recommendation && (
          <Block label={dict.nav.recommendations} delay={240}>
            <figure>
              <blockquote className="text-fg-2">“{recommendation.quote[lang]}”</blockquote>
              <figcaption className="mt-3 text-fg-3">
                <a href={recommendation.source} target="_blank" rel="noopener noreferrer" className={link}>
                  {recommendation.author}
                </a>
                , {recommendation.headline}
              </figcaption>
            </figure>
          </Block>
        )}

        <Block label={dict.nav.contact} delay={300}>
          <ul className="flex flex-col gap-1">
            <li>
              <a href={`mailto:${email}`} className={link}>
                {email}
              </a>
            </li>
            {linkedin && (
              <li>
                <a href={linkedin.href} target="_blank" rel="noopener noreferrer" className={link}>
                  LinkedIn
                </a>
              </li>
            )}
            {github && (
              <li>
                <a href={github.href} target="_blank" rel="noopener noreferrer" className={link}>
                  GitHub
                </a>
              </li>
            )}
            <li>
              <a href={resumeHref} download className={link}>
                {dict.contact.resume}
              </a>
            </li>
          </ul>
        </Block>
      </div>

      <footer className="simple-in mt-20 text-sm text-fg-3" style={{ "--at": "360ms" } as React.CSSProperties}>
        © {new Date().getFullYear()} José Henrique ·{" "}
        <Link href={`/${lang}`} className="transition-colors hover:text-fg focus-visible:text-fg">
          {dict.simple.full}
        </Link>
      </footer>
    </main>
  );
}
