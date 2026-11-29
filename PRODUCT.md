# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences with equal weight:

- **People hiring for front-end internships or junior roles** (recruiters, tech leads). They skim quickly, often from a LinkedIn link, to decide whether to talk to José. Their next step is to download the résumé (PDF) or reach out by email/LinkedIn.
- **Freelance clients** (small companies or individuals who need a website). They want to see whether José can build theirs. Their next step is to get in touch to discuss a project.

## Product Purpose

The personal portfolio of José Henrique, a front-end developer and Software Engineering student at UniEvangélica (Anápolis, GO, Brazil). It exists to turn a visit into a conversation, whether that conversation is a job interview or a freelance project. Success means a visitor leaves knowing what José does, believing he does it well, and with an obvious way to contact him.

## Positioning

A front-end developer who:

- turns design prototypes (Figma) into faithful, fast, accessible interfaces;
- pairs front-end with cybersecurity and Docker knowledge (what his recommendation singles out);
- takes initiative: he came up with HidroLink and co-led its team at a 2-day hackathon, as its only front-end developer.

The portfolio itself is proof of the first point: its craft, speed and accessibility are part of the pitch.

## Capabilities and Constraints

- Existing codebase: Next.js 16 (App Router), React 19, Tailwind CSS v4, next-themes, TypeScript. Deployed on Vercel at josehdev.vercel.app. Stays on this stack and this deployment.
- Bilingual, Portuguese and English, with routes `/pt` and `/en`; both must stay.
- Light and dark themes with a toggle; both must stay.
- Content that must be kept: About (bio + tech stack), Experience (FTT internship, UniCietec hackathon), Projects (Landing page Cruzeiro, TERA, HidroLink, Verum, Alecrim Vet, Netflix Clone), Recommendation, Contact (email with copy button, GitHub, LinkedIn) and the résumé PDF download.
- Content lives in `data/*.ts` and `messages/{pt,en}.json`.
- Builds must be run from the correctly cased path `C:\Users\José Henrique\Desktop\Projetos\portfolio02`. With a lowercase `desktop\projetos` path, Next fails while prerendering `/_global-error`.

## Evidence on Hand

- Profile photo: `public/foto-jose-henrique.jpg`.
- Project screenshots: `public/projects/{cruzeiro,tera,hidrolink,verum,alecrim-vet}.jpg`. Netflix Clone has none.
- Résumé: `public/curriculo-jose-henrique-castro.pdf`.
- One real LinkedIn recommendation, from Igor Ferreira (Software Engineer & Infrastructure), who worked with José on HidroLink. It is dated 2026-11-24 and lives in `data/recommendations.ts`. Its Portuguese text is kept verbatim.
- Absent, and not to be fabricated: other testimonials, client logos, metrics, years of experience, awards.

## Product Principles

1. The site is the strongest work sample: whatever it claims about craft, speed or accessibility, it must demonstrate.
2. Serve both audiences on one page, with a clear next step: résumé for hiring, contact for projects.
3. Show, don't claim: real projects, real screenshots, a real recommendation. Never invent proof.
4. Content parity between Portuguese and English.

## Accessibility & Inclusion

Strong accessibility is a stated priority and part of the positioning:

- full keyboard navigation with visible focus;
- screen-reader semantics (landmarks, labels, a skip link);
- WCAG AA contrast in both themes;
- `prefers-reduced-motion` respected by every animation.
