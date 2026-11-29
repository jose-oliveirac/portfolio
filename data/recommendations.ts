import type { Localized } from "./experience";

export type Recommendation = {
  author: string;
  /** Job title, as shown on the author's LinkedIn */
  headline: string;
  /** How we know each other, e.g. "worked on the same team" */
  relation: Localized;
  /** "YYYY-MM-DD": when it was written */
  date: string;
  /** The text in its original language (pt) and a translation (en) */
  quote: Localized;
  /** Where the recommendation can be checked */
  source: string;
};

export const recommendations: Recommendation[] = [
  {
    author: "Igor Ferreira",
    headline: "Software Engineer & Infrastructure",
    relation: {
      pt: "Trabalhou comigo no HidroLink",
      en: "Worked with me on HidroLink",
    },
    date: "2026-11-24",
    quote: {
      // Kept exactly as written on LinkedIn
      pt: "Trabalhei com o José em alguns projetos além de estudar junto dele. Trabalhamos juntos principalmente no Hidrolink. É perceptível quanto ele é esforçado e dedicado, suas ideias são produtivas e ele tem muito conhecimento que agregou muito no desenvolvimento do Hidrolink, e além do mais tem de fato uma aptidão na área. Suas habilidades Front-end alinhados com o conhecimento de cibersegurança foram oque mais fez a diferença, e despertou o interesse de trabalhar com ele.",
      en: "I have worked with José on a few projects, besides studying alongside him. We worked together mainly on HidroLink. It is clear how hard-working and dedicated he is: his ideas are productive, and he has a lot of knowledge that added a great deal to HidroLink’s development. On top of that, he has a real aptitude for the field. His front-end skills combined with his cybersecurity knowledge were what made the biggest difference, and made me want to work with him.",
    },
    source: "https://www.linkedin.com/in/josehdev/details/recommendations/",
  },
];
