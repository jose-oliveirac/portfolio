import { locale } from "next/root-params";
import { Engraved, Panel } from "@/components/instrument/Panel";
import { experiences } from "@/data/experience";
import { formatMonth } from "@/lib/date";
import { getDictionary } from "@/lib/dictionaries";

/** The unit's log: each job or event as an entry with its dates on a readout. */
export async function Experience() {
  const dict = await getDictionary();
  const lang = (await locale()) === "en" ? "en" : "pt";

  return (
    <Panel id="experience" title={dict.experience.title} code="JH-01 / LOG">
      <ol className="divide-y divide-line">
        {experiences.map((job) => {
          const current = !job.end;
          return (
            <li
              key={job.company + job.start}
             
              className="grid gap-4 py-8 first:pt-0 last:pb-0 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12"
            >
              <div className="well self-start rounded-key px-4 py-3">
                <p className="figures font-legend text-sm uppercase text-fg">
                  {formatMonth(job.start, lang)}
                  {/* One-month events (like a hackathon) show a single date */}
                  {job.end !== job.start && (
                    <> — {job.end ? formatMonth(job.end, lang) : dict.experience.present}</>
                  )}
                </p>
                {current && (
                  <p className="mt-2 flex items-center gap-2 font-legend text-legend uppercase text-fg-2">
                    <span aria-hidden className="led" />
                    {dict.experience.present}
                  </p>
                )}
              </div>

              <div className="min-w-0">
                <h3 className="text-2xl font-semibold tracking-tight text-fg sm:text-3xl">{job.role[lang]}</h3>
                <p className="mt-2 text-fg-2">
                  <span className="text-fg">{job.company}</span> · {job.location}
                </p>
                <ul className="mt-5 max-w-[68ch] list-disc space-y-2 pl-5 leading-relaxed text-fg-2 marker:text-fg-3">
                  {job.achievements.map((item) => (
                    <li key={item.pt}>{item[lang]}</li>
                  ))}
                </ul>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {job.stack.map((tech) => (
                    <li key={tech}>
                      <Engraved>{tech}</Engraved>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
