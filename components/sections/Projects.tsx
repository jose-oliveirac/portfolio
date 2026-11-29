import { locale } from "next/root-params";
import { Panel } from "@/components/instrument/Panel";
import { Sequencer } from "@/components/instrument/Sequencer";
import { projects } from "@/data/projects";
import { getDictionary } from "@/lib/dictionaries";

/** Projects on the step sequencer (data and copy prepared here, on the server). */
export async function Projects() {
  const dict = await getDictionary();
  const lang = (await locale()) === "en" ? "en" : "pt";

  return (
    <Panel id="projects" title={dict.projects.title} code="JH-01 / SEQ" material="liquid">
      <Sequencer
        projects={projects.map((project) => ({
          title: project.title,
          description: project.description[lang],
          stack: project.stack,
          image: project.image,
          repo: project.repo,
          live: project.live,
          badges: [
            ...(project.badge ? [project.badge[lang]] : []),
            ...(project.inProgress ? [dict.projects.inProgress] : []),
          ],
        }))}
        labels={{
          select: dict.projects.select,
          code: dict.projects.code,
          live: dict.projects.live,
          stack: dict.projects.stack,
          noImage: dict.projects.noImage,
        }}
      />
    </Panel>
  );
}
