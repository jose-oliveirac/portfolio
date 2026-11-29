import { SceneProvider, type SceneItem } from "@/components/scene/SceneProvider";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Experience } from "@/components/sections/Experience";
import { Projects } from "@/components/sections/Projects";
import { Recommendations } from "@/components/sections/Recommendations";
import { Contact } from "@/components/sections/Contact";
import { projects } from "@/data/projects";
import { getDictionary } from "@/lib/dictionaries";

export default async function HomePage() {
  const dict = await getDictionary();

  // What the page-wide screen can show: the JH mark (the favicon drawing, at 1024px in
  // public/jh-mark.svg), then every project that has a picture
  const items: SceneItem[] = [
    { image: { src: "/jh-mark.svg", width: 1024, height: 1024 }, label: dict.hero.mark, detail: dict.hero.role },
    ...projects.flatMap((project) =>
      project.image ? [{ image: project.image, label: project.title, detail: project.stack.join(" · ") }] : [],
    ),
  ];

  return (
    <SceneProvider items={items}>
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Recommendations />
        <Contact />
      </main>
    </SceneProvider>
  );
}
