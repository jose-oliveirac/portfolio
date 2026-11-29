import { KeyLink } from "@/components/instrument/Key";
import { Panel } from "@/components/instrument/Panel";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { socials } from "@/data/socials";
import { getDictionary } from "@/lib/dictionaries";
import { email, resumeHref } from "@/lib/site";

/** Two doors, one per audience: roles (résumé, LinkedIn) and projects (email). */
export async function Contact() {
  const dict = await getDictionary();
  const linkedin = socials.find((social) => social.label === "LinkedIn");

  return (
    <Panel id="contact" title={dict.contact.title} code="JH-01 / I-O">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="well rounded-screen p-5 sm:p-8">
          <h3 className="text-2xl font-semibold tracking-tight text-fg">{dict.contact.hiringTitle}</h3>
          <p className="mt-3 max-w-[48ch] leading-relaxed text-fg-2">{dict.contact.hiringText}</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <KeyLink href={resumeHref} download legend={dict.contact.resume} glyph="arrow-down" variant="action" />
            {linkedin && (
              <KeyLink
                href={linkedin.href}
                target="_blank"
                rel="noopener noreferrer"
                legend={dict.contact.linkedin}
                glyph="arrow-up-right"
              />
            )}
          </div>
        </div>

        <div className="well rounded-screen p-5 sm:p-8">
          <h3 className="text-2xl font-semibold tracking-tight text-fg">{dict.contact.projectTitle}</h3>
          <p className="mt-3 max-w-[48ch] leading-relaxed text-fg-2">{dict.contact.projectText}</p>
          <a
            href={`mailto:${email}`}
            className="figures mt-6 inline-block font-legend text-base break-all text-fg underline decoration-line-strong hover:decoration-action sm:text-lg"
          >
            {email}
          </a>
          <div className="mt-6 grid items-start gap-3 sm:grid-cols-2">
            <KeyLink href={`mailto:${email}`} legend={dict.contact.email} glyph="arrow-up-right" />
            <CopyEmailButton
              email={email}
              label={dict.contact.copy}
              copiedLabel={dict.contact.copied}
              failedLabel={dict.contact.copyFailed}
            />
          </div>
        </div>
      </div>
    </Panel>
  );
}
