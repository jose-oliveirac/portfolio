import type { StaticImageData } from "next/image";
import cruzeiro from "@/public/projects/cruzeiro.jpg";
import tera from "@/public/projects/tera.jpg";
import hidrolink from "@/public/projects/hidrolink.jpg";
import verum from "@/public/projects/verum.jpg";
import alecrimVet from "@/public/projects/alecrim-vet.jpg";
import netflixClone from "@/public/projects/netflix-clone.jpg";
import type { Localized } from "./experience";

export type Project = {
  title: string;
  description: Localized;
  stack: string[];
  /** GitHub repository */
  repo?: string;
  /** Deployed version */
  live?: string;
  image?: StaticImageData;
  /** Shown as a wide card above the others */
  featured?: boolean;
  /** Still being built: shows an "Em andamento" badge */
  inProgress?: boolean;
  /** Extra label next to the title, e.g. where the project was born */
  badge?: Localized;
};

export const projects: Project[] = [
  {
    title: "Landing page Cruzeiro",
    description: {
      pt: "Exposição virtual sobre a história do Cruzeiro, feita por um torcedor: sala de troféus, galeria de lendas em zigue-zague e títulos em degradê. Componentizada em React e TypeScript, responsiva e com HTML semântico.",
      en: "A virtual exhibition about the history of Cruzeiro, built by a fan: a trophy room, a zig-zag gallery of legends and gradient headlines. Componentized in React and TypeScript, responsive and built on semantic HTML.",
    },
    stack: ["React", "TypeScript", "Vite", "CSS"],
    repo: "https://github.com/jose-oliveirac/Landing-page-Cruzeiro",
    live: "https://jose-oliveirac.github.io/Landing-page-Cruzeiro/",
    image: cruzeiro,
    featured: true,
  },
  {
    title: "TERA",
    description: {
      pt: "Site institucional de uma consultoria de gestão. Fui responsável por todo o front-end, da arquitetura dos componentes à reprodução fiel do protótipo do Figma, trabalhando em dupla com um desenvolvedor back-end. Escrevi testes com Vitest e Jest e também dockerizei a aplicação.",
      en: "Corporate website for a management consultancy. I owned the entire front-end, from the component architecture to a faithful build of the Figma prototype, working alongside a back-end developer. I wrote tests with Vitest and Jest and also containerized the app with Docker.",
    },
    stack: ["React", "TypeScript", "Vite", "React Router", "Vitest", "Jest", "Docker"],
    repo: "https://github.com/jose-oliveirac/TERA-Front",
    image: tera,
    featured: true,
  },
  {
    title: "HidroLink",
    description: {
      pt: "Criado no Hackathon de Inovação da UniEvangélica: um painel de irrigação para pequenos produtores rurais de Goiás, com umidade do solo vinda de sensores IoT, clima e recomendação de quando irrigar. Idealizei o projeto, fui co-líder do time e construí todo o front-end: arquitetura, rotas, navegação e login.",
      en: "Born at UniEvangélica's Innovation Hackathon: an irrigation dashboard for small farmers in Goiás, Brazil, showing soil moisture from IoT sensors, weather and when to water. I came up with the idea, co-led the team and built the entire front-end: architecture, routing, navigation and login.",
    },
    stack: ["React", "TypeScript", "Vite"],
    repo: "https://github.com/jose-oliveirac/HidroLink",
    badge: { pt: "Hackathon UniCietec", en: "UniCietec Hackathon" },
    image: hidrolink,
    featured: true,
  },

  {
    title: "Verum",
    description: {
      pt: "Sistema de gestão acadêmica e operacional da UniEvangélica, com painel para a administração e telas de celular para alunos e colaboradores: cadastros, agenda de eventos, presença por QR Code e alertas de manutenção. No estágio na Fábrica de Tecnologias Turing, investigo e corrijo bugs de interface em uma base de código compartilhada com o time. O projeto está em fase final de desenvolvimento.",
      en: "UniEvangélica's academic and operations management system, with an admin dashboard and mobile screens for students and staff: records, event schedules, QR Code attendance and maintenance alerts. During my internship at Fábrica de Tecnologias Turing, I track down and fix interface bugs in a codebase shared with the team. The project is in its final stage of development.",
    },
    stack: ["React", "JavaScript", "Vitest", "Sass"],
    image: verum,
    inProgress: true,
    featured: true,
  },

  {
    title: "Alecrim Vet",
    description: {
      pt: "Landing page de uma clínica veterinária fictícia, feita para o meu portfólio. Um seletor \"cão ou gato\" troca a foto, a cor de destaque e o título, espalhando a mudança pela página com a View Transitions API. Tem cards 3D, uma trilha de pegadas que avança com a rolagem e galeria com lightbox, tudo em CSS puro com design tokens e HTML pré-renderizado.",
      en: "A landing page for a fictional veterinary clinic, built for my portfolio. A \"dog or cat\" switch changes the photo, the accent color and the headline, spreading the change across the page with the View Transitions API. It has 3D cards, a paw-print trail that moves with the scroll and a gallery with a lightbox, all in pure CSS with design tokens and pre-rendered HTML.",
    },
    stack: ["React", "TypeScript", "Vite", "CSS"],
    repo: "https://github.com/jose-oliveirac/alecrim-vet",
    live: "https://alecrimvet.vercel.app",
    image: alecrimVet,
    featured: true,
  },

  {
    title: "Netflix Clone",
    description: {
      pt: "Clone da Netflix com autenticação e banco de dados no Firebase, catálogo vindo da API do TMDB e assinatura via Stripe Checkout.",
      en: "A Netflix clone with Firebase authentication and database, a catalog from the TMDB API and subscriptions through Stripe Checkout.",
    },
    stack: ["React", "Redux", "Firebase", "Stripe"],
    image: netflixClone,
    inProgress: true,
  },
];
