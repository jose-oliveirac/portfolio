---
name: JH-01
description: José Henrique's portfolio as a creator-hardware desk instrument whose screen renders live 3D in ASCII.
colors:
  charcoal-900: "#16181b"
  charcoal-950: "#0f1113"
  gunmetal-800: "#22262a"
  gunmetal-700: "#2c3136"
  gunmetal-600: "#3a4046"
  gunmetal-500: "#4f565d"
  steel-300: "#aab0b7"
  steel-400: "#9aa1a9"
  bone-50: "#f5f2eb"
  bone-100: "#e6e2d9"
  putty-200: "#cfcabf"
  putty-300: "#b3ad9f"
  putty-400: "#948d7e"
  ink-900: "#1b1c1f"
  ink-700: "#45484e"
  safety-orange: "#ff6a00"
  safety-orange-deep: "#8f3a00"
  screen-glass: "#090b0c"
  phosphor: "#ece8dd"
  phosphor-dim: "#7d796f"
  led-on: "#41d17d"
typography:
  display:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "clamp(2.5rem, 1.6rem + 3.2vw, 5.5rem)"
    fontWeight: 500
    lineHeight: 0.95
    letterSpacing: "0.01em"
  section-title:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "2.25rem"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "0.025em"
  legend:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "0.12em"
  heading:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.65
rounded:
  key: "10px"
  screen: "14px"
  chassis: "22px"
  engraved: "6px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "6": "24px"
  "8": "32px"
  "12": "48px"
  "16": "64px"
  "24": "96px"
components:
  key:
    backgroundColor: "{colors.bone-100}"
    textColor: "{colors.ink-900}"
    typography: "{typography.legend}"
    rounded: "{rounded.key}"
    padding: "28px 12px 10px"
    height: "56px"
  key-alt:
    backgroundColor: "{colors.putty-200}"
    textColor: "{colors.ink-900}"
    typography: "{typography.legend}"
    rounded: "{rounded.key}"
  key-action:
    backgroundColor: "{colors.safety-orange}"
    textColor: "{colors.ink-900}"
    typography: "{typography.legend}"
    rounded: "{rounded.key}"
    height: "80px"
  screen:
    backgroundColor: "{colors.screen-glass}"
    textColor: "{colors.phosphor}"
    rounded: "{rounded.screen}"
  chassis-plate:
    backgroundColor: "{colors.gunmetal-800}"
    textColor: "{colors.bone-100}"
    rounded: "{rounded.chassis}"
    padding: "48px"
  readout:
    backgroundColor: "{colors.charcoal-950}"
    textColor: "{colors.bone-100}"
    typography: "{typography.legend}"
    rounded: "{rounded.key}"
    padding: "12px 16px"
  engraved-label:
    textColor: "{colors.steel-300}"
    typography: "{typography.legend}"
    rounded: "{rounded.engraved}"
    padding: "4px 10px"
---

# Design System: JH-01

The source of truth for tokens is `design-system/tokens.json` (W3C Design Tokens format 2025.10, three tiers). `npm run tokens` generates `app/tokens.css`, and it also runs before `dev` and `build`. Components use semantic and component tokens only. This file records how the built system uses them.

## Overview

**Creative North Star: "The Instrument You Play"**

The portfolio is a single creator-hardware desk instrument, seen at one scale and from one point of view:

- a machined charcoal chassis (a bone chassis in the light theme);
- bone and putty keycaps with dye-sublimated mono legends;
- a liquid-glass rotary dial that also answers the real keyboard;
- one safety-orange key;
- a dark-glass screen on which a WebGL scene renders live in typewriter glyphs.

The first viewport is the instrument's top plate. The sections below it are further plates of the same machine. Visitors play it: they turn the dial, press keys (on screen or on their own keyboard) and step the sequencer, rather than scrolling past decoration.

The world serves two audiences equally. People hiring for roles get the résumé one press away. Freelance clients get the inbox one press away. The orange key is the shared door.

**Key Characteristics:**
- One world owns the page: chassis, keys, knob, screen and readouts are the components, not ornaments on a template.
- The screen is the only place light lives: phosphor glyphs on glass, never glow on the chassis.
- Safety orange is reserved for the action that matters (hire, the résumé, the active step).
- Mono legends name things; a sans carries every sentence a visitor actually reads.
- Every control has full keyboard parity and a still state for reduced motion.

## Colors

The palette is restrained and physical: anodized grays, keycap plastics and one signal color.

- **Theming:** the theme swaps 13 semantic tokens (`surface-*`, `border-*`, `text-*`, `action*`, `focus`, `status-on`).
- **Physical objects stay the same in both themes:** keys, screen glass and phosphor never change.

### Primary
- **Safety Orange** (#ff6a00): the face of the action key, the selected sequencer step, the résumé key, focus rings and text selection.
- **Safety Orange Deep** (#8f3a00): the action key's side wall, and orange text on light surfaces (5.86:1 on bone-100).

### Neutral
- **Charcoal and Gunmetal** (#0f1113 to #4f565d):
  - page, chassis, panels and recessed wells in the dark theme;
  - borders come from gunmetal-600 and gunmetal-500.
- **Bone and Putty** (#f5f2eb to #948d7e):
  - keycap faces (bone-100), alt keycaps (putty-200) and key walls (putty-400);
  - the whole chassis in the light theme.
- **Steel** (#aab0b7 and #9aa1a9): secondary and tertiary text on dark (6.0:1 and 5.0:1 on panels).
- **Ink** (#1b1c1f and #45484e): legends on keys (13.2:1 on bone) and text in the light theme.
- **Screen Glass, Phosphor and Phosphor Dim** (#090b0c, #ece8dd, #7d796f): the screen's whole palette (16.1:1 and 4.5:1).
- **LED** (#41d17d): the status light. It always sits next to a text label.

### Named Rules
**The One Door Rule.** Safety orange marks only the action that matters. In the first viewport exactly one element is orange: the hire key.

**The No Amber Rule.** The screen is bone-white phosphor on dark glass, never an amber LCD. The person this portfolio belongs to rejected warm accents on blue, and amber reads as that.

## Typography

**Legend font:** Martian Mono (variable, `wdth` axis), loaded with next/font as `--font-legend`.
**Text font:** Geist, loaded as `--font-text`.

Martian Mono is the instrument's printing: legends, readouts, section titles and the display name on the screen. Geist is for reading: bios, project descriptions, the recommendation.

### Hierarchy
- **Display** (500, `clamp(2.5rem, 1.6rem + 3.2vw, 5.5rem)`, line-height 0.95, uppercase): the name on the screen glass, and the project title when one is loaded.
- **Section title** (500, 1.5rem to 2.25rem, uppercase): silkscreened plate titles.
- **Heading** (Geist 600, 1.5rem to 1.875rem, tracking -0.025em): job roles, project names, contact doors.
- **Body** (Geist 400, 1.125rem, line-height 1.65, max 60–68ch): every paragraph.
- **Legend** (Martian Mono 400, 0.75rem, tracking 0.12em, uppercase): keycaps, readout labels, status lines, codes.
- **Figures**: every date, counter and step number uses `tabular-nums slashed-zero`.

### Named Rules
**The Legend Rule.** Mono names things and Geist explains them. A sentence longer than a label is set in Geist.

## Layout

- **Plate:** content sits on chassis plates up to 90rem wide, inset 12px, 24px and 32px from the viewport edge on phones, tablets and desktop.
- **Plate padding:** 20px, 32px and 48px across the same breakpoints.
- **First plate:** a grid of a screen and a control column (21–23rem).
  - The control column holds the keys on top, the knob in a well, and the orange action at the bottom, aligned to the screen's base.
  - Below `lg` it stacks: screen, knob, tagline, then the action ahead of the keys, so the primary action lands in the 390×844 first viewport.
- **Section plates:** each one is title then content, usually a 16–18rem readout or well column beside a reading column.
- **Spacing:** a 4px base (`space-1` to `space-24`).
- **Navbar:** see Components → Navigation.

## Elevation & Depth

Depth is physical, never luminous. It comes from three devices only.

### Shadow Vocabulary
- **Chassis:** `inset 0 1px 0 rgb(255 255 255 / .06), 0 24px 48px -24px rgb(0 0 0 / .55)`. This is a machined top edge plus a soft drop to the desk.
- **Well:** `inset 0 2px 6px rgb(0 0 0 / .45), inset 0 -1px 0 rgb(255 255 255 / .05)`. A recess cut into the plate: it holds the screen, the knob, readouts and the contact doors.
- **Key wall at rest:**
  `0 4px 0 0 var(--key-side), 0 7px 10px -2px rgb(0 0 0 / .45), inset 0 1px 0 rgb(255 255 255 / .55)`
  The 4px wall is the keycap's real side, drawn below its face. The blurred layer is its shadow on the plate.
- **Key wall when pressed:** the wall drops to 1px and the face moves down 3px (`translate: 0 3px`).

### Named Rules
**The Key Travel Rule.** Pressing is shown by travel, never by color alone. `:active` and `[data-pressed]` move the face down 3px and collapse the wall.

**The Light Lives in the Screen Rule.** No glows, gradients or neon on the chassis. Light only exists as phosphor on glass, plus the LED.

## Shapes

- **Radii:** key 10px, screen 14px, chassis 22px, engraved labels 6px.
- **Round shapes:** only the knob and the LED are circles. Nothing is a pill.

## Components

### Keys
- **Anatomy:** a bone face over a darker wall. A 1.5px-stroke SVG glyph sits in the top-right corner. The uppercase legend sits bottom-left. Minimum height 56px.
- **Variants:** `key` (bone), `key-alt` (putty, for secondary actions and utilities) and `key-action` (safety orange with a deep-orange wall).
- **States:**
  - hover lightens the face 8%;
  - active and pressed use key travel;
  - focus shows a 2px orange outline offset 5px;
  - `aria-disabled` sets 45% opacity and no pointer events.
- **Markup:** a link (`KeyLink`) navigates; a button (`KeyButton`) acts in place. Latched keys (hire open, email copied, active step) use `data-pressed`.

### Glass Dial (selector)
- **What it is:** a rotary selector made of liquid glass, like the 3D glass icons of iOS (`Knob`, used by `SceneKnob`).
- **Look:** a clear, blurred dome with a light-catching rim, a specular highlight at the top left and a faint one at the bottom right. Fine glass grooves and a glowing orange bead turn with the value, while the light stays fixed. An orange arc on the ring shows how far it is turned.
- **3D:** the dome leans toward the pointer (up to 14°, in perspective) and springs into each detent.
- **Input:**
  - drag in any direction (22px per step);
  - click to step forward;
  - mouse wheel;
  - click a tick;
  - its ARIA slider keys;
  - glass ‹ › keys;
  - while the hero is in view, the real keyboard's ← → and 1–6.
- **Server/client match:** drawing coordinates are rounded to three decimals, so the server and the browser render identical markup.

### Typed Name
- **What it does:** the hero types itself in like a terminal session.
  1. `~/portfolio $ whoami` (75ms per character);
  2. a beat;
  3. the name, line by line (95ms per character);
  4. the role (28ms per character).
- **Caret:** an orange bar rides along with each character as it types, then blinks after "HENRIQUE".
- **How it is built:** pure CSS (`Typed` / `Caret`, `.type-char`, `.type-caret`). Characters keep their space while hidden, so nothing jumps.
- **Accessibility:** the h1 carries the full name in `aria-label`, and the role is repeated in `sr-only` text.
- **Motion off:** `--motion` 0 makes every delay zero, so the text simply appears.

### Star Layer
- **What it is:** a quiet sky drawn on a 2D canvas over the screen and under all content (`StarLayer`).
- **What it shows:**
  - tiny four-point stars (one per 8,500px², 4px and up), twinkling, from one cached sprite per theme color; about one in five shines with a halo about four times its size that pulses slowly;
  - 14% near stars that drift toward the viewer in 3D and lean with the mouse;
  - a shooting star (a four-point star leading a fading tail) every 5 to 12 seconds.
- **Scroll:** the sky slides up as the page scrolls down, near stars faster (parallax).
- **Theme and motion:** stars use `--screen-ink`, so they are ink on paper in the light theme. With motion off it is one still frame.

### Screen (signature component)
- **Where it lives:** the page itself is the screen.
  - `SceneProvider` draws one fixed, full-viewport WebGL scene behind everything, with no frame.
  - The hero, keys and panels float over it.
- **What it shows:** a relief of the picture in view, rendered by a full-screen shader as glyphs from a 12-step ramp (` .,:;-=+*#%@`).
  - Cells are 5×9px, with five taps per cell.
  - Each glyph is tinted lightly with the picture's own color (`tint` 0.7) over a faint backdrop of the picture (`backdrop` 0.22), so you can tell the projects apart.
- **Follows the scroll:**
  - In the hero: the knob's choice (the JH mark, then each project).
  - In Projects: the sequencer's project.
  - Behind the reading sections: the same picture, dimmed (`dim` 0.65) so text reads.
- **JH mark:** the first screen item is the favicon drawing itself (`public/jh-mark.svg`, a 1024px copy of `app/icon.svg`): the blue gradient tile, the white JH and the dot. It keeps its own colors (lifted with brightness 1.7, so the navy tile can draw glyphs), and its rounded corners are transparent, so it floats like the icon.
- **Screenshots:** keep their colors (saturate 1.3) and fade at all four edges. Transparency drives a `presence` term, so nothing outside the picture draws.
- **Relief:** shaped by a blurred copy of the picture: 0.2 for the mark (the white letters rise off the tile), 0.08 for screenshots, so small bright details cannot balloon toward the viewer.
- **Light theme ("ink on paper"):** the screen is bone paper, and ink goes where the picture is dark, capped at 80% density.
- **Motion:**
  - With motion on, the screen powers on with a top-to-bottom scan carrying a band of static (1.4s).
  - Each change flattens the relief, swaps the picture through a burst of static, and raises it again.
  - The relief sways gently and leans toward the mouse.
- **Fallbacks:** without WebGL the screen stays empty glass (all content is in the DOM). With motion off it renders on demand only.

### Glass and Liquid Glass
- **Glass keys (`keycap-glass`):**
  - translucent face (`--glass-face`), a 1px edge (`--glass-border`), and a 6px backdrop blur that keeps legends readable over the moving glyphs;
  - the same 3px travel as the bone key;
  - used for every key on the screen, except the one orange action key.
- **Reading panels (`panel-glass`):** nearly opaque (`--surface-glass`), for sections people read.
- **Liquid glass (`liquid-glass`):** used for the Projects panel and its step keys, where the screen should show through.
  - a clear pane with blur(22px) and saturate(1.6);
  - a light-catching rim: a masked gradient border, bright at the top left with a faint second highlight at the bottom right;
  - inner specular lines.

### Scroll Choreography
- **Pixel build (`PixelReveal`):** the first time a panel scrolls in, it is built out of 14px blocks in about 0.65s.
  - The panel starts covered in screen color (`--screen-bg`).
  - Blocks resolve in a fast, mostly top-to-bottom scatter, each flashing in `--screen-ink` for 70ms as it lands.
  - The content is in the DOM and readable the whole time; only a decorative canvas covers it.
  - Panels already on screen at load, and visitors with motion off, are not animated.
- **Scroll-driven (`animation-timeline`, no JavaScript):**
  - the hero recedes (`plate-recede`);
  - each panel title is silkscreened left to right (`silkscreen`);
  - the sticky bar's progress line fills as you scroll.
- **Motion switch:** distances are multiplied by `--motion` (0 with motion off).

### Sequencer
- **Widget:** ARIA tabs. The numbered step keys (`01`–`06`) are the tabs: the selected one is the solid orange key, and the rest are liquid-glass keys.
- **Selecting a step** also loads that project onto the page-wide screen.
- **Panel:** a well with the real screenshot, revealed by a scan, plus the title, badges, description, engraved stack labels, and glass Live/Code keys.

### Readouts and Engraved Labels
- **Readouts:** a mono label and value inside a well.
- **Engraved labels:** bordered, 6px radius, mono 0.75rem. They are for technologies only. They are not keys, so they are not raised.

### Motion Key
- **What it does:** a latching alt key that turns animations on or off for the visitor (`lib/motion.ts`). It starts from the OS "reduce motion" setting, and the choice is stored in localStorage.
- **How the rest follows:** `<html data-motion="on|off">` lets the CSS follow the choice. Latched down means motion on (`aria-pressed`).

### Navigation
- **Navbar (`Navbar`):** discreet, centered, always available.
  - At the top of the page it is just text on the screen.
  - Once you scroll it condenses into a small glass pill.
  - It slides away while you scroll down and returns when you scroll up.
  - An orange 1px marker glides under the link of the section in view.
  - A small JH tile (the favicon) links home.
  - The orange hire pill only joins after the hero, which has its own hire key, has scrolled away.
- **Hero keys:** the glass key grid in the hero is the full navigation.
- **Skip link:** an orange key at the top left that appears on the first Tab.

## Do's and Don'ts

### Do:
- **Do** build new surfaces as plates of the same instrument: chassis, wells, keys, readouts.
- **Do** keep safety orange for the one action that matters on each view.
- **Do** give every control keyboard parity and a reduced-motion still state.
- **Do** set reading text in Geist at 60–68ch, and labels in Martian Mono.
- **Do** run `npm run tokens` after editing `design-system/tokens.json`. Never edit `app/tokens.css` by hand.

### Don't:
- **Don't** add amber or neon glows. Glass blur only sits over the screen, where it keeps text and legends readable; it is never decoration elsewhere.
- **Don't** use primitives (`--p-*`) inside components. Go through the semantic or component tokens.
- **Don't** convey state by color alone. Pair it with travel, a latch, a label or a glyph.
- **Don't** add eyebrows or kickers above headings. Plate codes sit beside titles and hide on phones.
- **Don't** use Unicode characters as icons. Draw them as SVG glyphs in the 1.5px stroke set (`components/instrument/Glyph.tsx`).
