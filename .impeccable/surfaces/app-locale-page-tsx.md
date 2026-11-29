---
version: 1
slug: "app-locale-page-tsx"
primary_target: "app/[locale]/page.tsx"
related_targets: []
---

## Scope

Home page of the portfolio (`app/[locale]/page.tsx`, PT and EN), plus a `/design-system` page that documents the system. Visitor mode: Experience (the work leads). The page is still judged on its two actions: download the résumé (hiring audience) and start a project (freelance audience).

## Direction contract

THESIS: José as a creator-hardware desk instrument whose screen renders live 3D in typewriter glyphs: a tactile instrument you play rather than a page you scroll. It refuses the dev-portfolio default: dark hero, name, two buttons, a grid of project cards.

OWN-WORLD:
- Charcoal and gunmetal chassis (light theme: bone chassis), bone and putty keycaps with mono legends and silkscreened corner glyphs, knurled aluminium knob.
- One safety-orange key (#FF6A00 family) reserved for the action that matters.
- Dark-glass screen with bone-white phosphor glyphs. No amber anywhere: the user rejected warm accents on blue.
- Depth comes from key travel and overlap, never glow.

STORY: A recruiter or client turns the knob or presses keys, sees José's portrait and then each project re-rendered as live ASCII relief, reads real details on readouts, and presses the orange key to hire or download the résumé.

FIRST VIEWPORT: The whole viewport is the instrument's top plate.
- Left two-thirds: a large dark-glass screen. A WebGL relief of José's photo renders in ASCII; the overlay shows name, role and a status line.
- Right: a 3×3 keycap grid for the sections, CV, PT/EN and theme.
- Under the screen: a knob that scrubs portrait → projects 01–06, with a step counter.
- Bottom right: a wide orange CONTRATAR key opening Hire / Résumé.
- Above the plate: a silkscreen strip "JH-01 · FRONT-END INSTRUMENT · SERIAL".

FORM: Fused direction. Creator-hardware bench (challenger design-canon-creator-hardware-bench) as the world, with the ASCII live-scene render (medium-native-ascii-live-scene-render) as the screen's native medium. Chosen by the user from the round; seed:5ec85af241e7bc8a.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.

## Notes

- Signature interaction: the knob, plus the projects step-sequencer. Selecting a step loads that project into the screen, both as an ASCII relief and as the real screenshot. It has full keyboard parity (slider and tabs semantics).
- Motion grammar: key travel snaps (productive tokens), knob detents, and the screen re-render (an expressive token). Everything stills under reduced motion.
- Fallback: when WebGL is missing or reduced motion is on, the screen shows a static ASCII frame or the plain image. All content stays in the DOM.

## Adaptations from the contract (with evidence)

- FIRST VIEWPORT: the knob moved from under the screen into the control column on desktop (it stays under the screen below lg). Evidence: the first render left an empty band in the control column between keys and action. The knob still drives the screen it sits beside.
- FIRST VIEWPORT: section keys are a 2×3 grid plus a 3-key utility row instead of a 3×3 grid. Evidence: Portuguese legends ("EXPERIÊNCIA", "RECOMENDAÇÃO") clipped at 3 columns in the 20–23rem column.
- Phones: the orange hire key is ordered before the keys, so the primary action lands inside the 390×844 first viewport (first-viewport check).
- Orange also marks the selected sequencer step, as the world card does for an active step. In the first viewport, only the hire key is orange.
