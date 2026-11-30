"use client";

import { useEffect, useRef } from "react";

/** A star: x/y in 0..1 of the screen, depth 0 (far) .. 1 (near). */
type Star = {
  x: number;
  y: number;
  depth: number;
  /** 0..1, skewed so most stars are faint (as in a real sky) */
  brightness: number;
  /** Index into the color palette */
  tint: number;
  phase: number;
  /** Scintillation speed */
  rate: number;
  near: boolean;
};

/** A meteor streaking across, in CSS pixels; life goes 1 -> 0. */
type Meteor = { x: number; y: number; vx: number; vy: number; life: number; length: number };

/** Star colors by temperature, hottest first: blue-white to orange. Weights favor white. */
const palette = ["#9db4ff", "#c3d1ff", "#e7ecff", "#fdfbff", "#fff4e8", "#ffe1b8", "#ffc58f"];
const paletteWeights = [0.08, 0.16, 0.22, 0.26, 0.14, 0.09, 0.05];

/** Individually animated stars (the bright and the near ones), per square pixel. */
const areaPerLiveStar = 9000;
/** Faint background stars baked into one layer, per square pixel. */
const areaPerDustStar = 1400;
/** Share of live stars that come toward the viewer in 3D. */
const nearShare = 0.08;
/** Brightness above which a star shows diffraction spikes. */
const spikeThreshold = 0.82;

/** How far each layer moves per pixel scrolled: far dust barely, near stars a lot (parallax). */
const dustParallax = 0.08;
const starParallax = (depth: number) => 0.12 + depth * 0.65;

function pickTint() {
  let roll = Math.random();
  for (let index = 0; index < paletteWeights.length; index++) {
    roll -= paletteWeights[index];
    if (roll <= 0) return index;
  }
  return 3;
}

function createStar(near = Math.random() < nearShare): Star {
  return {
    x: Math.random(),
    y: Math.random(),
    depth: near ? 0.55 + Math.random() * 0.45 : 0.15 + Math.random() * 0.4,
    // Cubing a uniform value: lots of faint stars, a handful of bright ones
    brightness: 0.25 + 0.75 * Math.random() ** 3,
    tint: pickTint(),
    phase: Math.random() * Math.PI * 2,
    rate: 1.5 + Math.random() * 3,
    near,
  };
}

/** A point of light: a tight core with a soft falloff (how a star looks through air and a lens). */
function createPointSprite(color: string) {
  const size = 32;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d")!;
  const glow = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  glow.addColorStop(0, "#ffffff");
  glow.addColorStop(0.08, color);
  glow.addColorStop(0.22, color + "8c");
  glow.addColorStop(0.5, color + "1f");
  glow.addColorStop(1, color + "00");
  context.fillStyle = glow;
  context.fillRect(0, 0, size, size);
  return canvas;
}

/** Diffraction spikes: two thin rays crossing, bright at the center and fading out. */
function createSpikeSprite(color: string) {
  const size = 64;
  const center = size / 2;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d")!;
  const ray = (x0: number, y0: number, x1: number, y1: number) => {
    const gradient = context.createLinearGradient(x0, y0, x1, y1);
    gradient.addColorStop(0, color + "00");
    gradient.addColorStop(0.5, color);
    gradient.addColorStop(1, color + "00");
    context.strokeStyle = gradient;
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(x0, y0);
    context.lineTo(x1, y1);
    context.stroke();
  };
  ray(0, center, size, center);
  ray(center, 0, center, size);
  return canvas;
}

/** Normalizes any CSS color to #rrggbb, so an alpha byte can be appended to it. */
function toHex(color: string) {
  const probe = document.createElement("canvas").getContext("2d")!;
  probe.fillStyle = color;
  return probe.fillStyle.startsWith("#") ? probe.fillStyle : "#ece8dd";
}

/**
 * A realistic, quiet night sky over the screen, under the content:
 * - a baked layer of faint dust stars and a very faint Milky Way band (drawn once per size);
 * - live stars with real-sky brightness and color (blue-white to orange), scintillating;
 * - only the brightest show thin diffraction spikes, like stars in a telescope photo;
 * - a few near stars drifting toward the viewer in 3D and leaning with the mouse;
 * - now and then a meteor streaking across;
 * - it moves with the scroll: layers slide up at different speeds (parallax), and a fast
 *   scroll stretches the stars into short streaks along the movement, settling when it stops.
 * With motion off it is one still frame. In the light theme the sky is drawn in ink on paper.
 */
export function StarLayer({ still }: { still: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let ratio = 1;
    let stars: Star[] = [];
    let meteors: Meteor[] = [];
    let nextMeteor = 4 + Math.random() * 5;
    let dust: HTMLCanvasElement | null = null;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    // Scroll speed in px per second, smoothed; drives the streaks
    const scrolling = { last: window.scrollY, velocity: 0 };

    // Colors: real star colors on the dark screen, a single ink on paper
    let paper = false;
    let points: HTMLCanvasElement[] = [];
    let spikes: HTMLCanvasElement[] = [];
    let streakColors: string[] = [];
    const readTheme = () => {
      paper = !document.documentElement.classList.contains("dark");
      const ink = toHex(getComputedStyle(document.documentElement).getPropertyValue("--screen-ink").trim() || "#1b1c1f");
      const colors = paper ? palette.map(() => ink) : palette;
      points = colors.map(createPointSprite);
      spikes = colors.map(createSpikeSprite);
      streakColors = colors;
    };

    /** Faint stars and the Milky Way, baked once: cheap to draw every frame afterwards. */
    const bakeDust = () => {
      const layer = document.createElement("canvas");
      layer.width = Math.round(width * ratio);
      layer.height = Math.round(height * ratio);
      const dustContext = layer.getContext("2d")!;
      dustContext.scale(ratio, ratio);

      // The band runs diagonally across the screen; its haze is a few very faint soft blobs
      const along = (t: number) => ({ x: width * (-0.1 + 1.2 * t), y: height * (0.95 - 0.8 * t) });
      if (!paper) {
        for (let blob = 0; blob < 14; blob++) {
          const center = along(blob / 13);
          const radius = Math.min(width, height) * (0.18 + Math.random() * 0.12);
          // Drawn three times (one screen up, here, one screen down) so the layer tiles without a
          // seam when it wraps around on scroll
          for (const shift of [-height, 0, height]) {
            const cy = center.y + shift;
            const haze = dustContext.createRadialGradient(center.x, cy, 0, center.x, cy, radius);
            haze.addColorStop(0, "rgba(170, 185, 230, 0.035)");
            haze.addColorStop(1, "rgba(170, 185, 230, 0)");
            dustContext.fillStyle = haze;
            dustContext.fillRect(center.x - radius, cy - radius, radius * 2, radius * 2);
          }
        }
      }

      const count = Math.round((width * height) / areaPerDustStar);
      for (let index = 0; index < count; index++) {
        // Two in five dust stars crowd into the band, the rest are scattered
        let x: number;
        let y: number;
        if (Math.random() < 0.4) {
          const center = along(Math.random());
          const spread = Math.min(width, height) * 0.12;
          x = center.x + (Math.random() + Math.random() - 1) * spread * 1.6;
          y = center.y + (Math.random() + Math.random() - 1) * spread;
        } else {
          x = Math.random() * width;
          y = Math.random() * height;
        }
        const size = 1.5 + Math.random() * 2.5;
        const sprite = points[pickTint()];
        dustContext.globalAlpha = 0.15 + Math.random() ** 2 * 0.45;
        // Wrap vertically too: stars pushed past an edge by the band reappear on the other side
        const wrapped = ((y % height) + height) % height;
        dustContext.drawImage(sprite, x - size / 2, wrapped - size / 2, size, size);
        if (wrapped < size) dustContext.drawImage(sprite, x - size / 2, wrapped + height - size / 2, size, size);
        if (wrapped > height - size) dustContext.drawImage(sprite, x - size / 2, wrapped - height - size / 2, size, size);
      }
      dust = layer;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      stars = Array.from({ length: Math.round((width * height) / areaPerLiveStar) }, () => createStar());
      bakeDust();
    };

    const draw = (time: number) => {
      context.clearRect(0, 0, width, height);
      const scroll = window.scrollY;
      // Streak length per unit of parallax: grows with scroll speed, capped
      const blur = still ? 0 : Math.max(-60, Math.min(60, scrolling.velocity * 0.03));

      // Dust layer: the farthest, so it drifts the least; it wraps around vertically
      if (dust) {
        let offset = (scroll * dustParallax) % height;
        if (offset < 0) offset += height;
        context.globalAlpha = 1;
        context.drawImage(dust, 0, -offset, width, height);
        context.drawImage(dust, 0, height - offset, width, height);
      }

      for (const star of stars) {
        const parallax = starParallax(star.depth);
        let y = (star.y * height - scroll * parallax) % height;
        if (y < 0) y += height;
        const x = star.x * width + pointer.x * star.depth * 16;
        y += pointer.y * star.depth * 10;

        // Scintillation: bright stars flicker quickly and irregularly, faint ones barely
        const flicker = still
          ? 1
          : 1 -
            (0.12 + star.brightness * 0.25) *
              (0.5 + 0.5 * Math.sin(time * 0.001 * star.rate + star.phase)) *
              (0.6 + 0.4 * Math.sin(time * 0.0037 * star.rate + star.phase * 3));
        const grow = star.near ? 1 + (star.depth - 0.55) * 2.2 : 1;
        const light = star.brightness * flicker;
        const size = (2 + star.brightness * 7) * grow;

        // While scrolling fast: a streak trailing behind the star, longer for nearer stars
        const streak = blur * parallax;
        if (Math.abs(streak) > 1.5) {
          const gradient = context.createLinearGradient(x, y, x, y + streak);
          gradient.addColorStop(0, streakColors[star.tint]);
          gradient.addColorStop(1, streakColors[star.tint] + "00");
          context.globalAlpha = Math.min(0.8, 0.25 + light * 0.6);
          context.strokeStyle = gradient;
          context.lineWidth = Math.max(1, size * 0.18);
          context.lineCap = "round";
          context.beginPath();
          context.moveTo(x, y);
          context.lineTo(x, y + streak);
          context.stroke();
        }

        context.globalAlpha = Math.min(1, 0.35 + light * 0.75);
        context.drawImage(points[star.tint], x - size / 2, y - size / 2, size, size);

        if (star.brightness > spikeThreshold) {
          const spike = (12 + (star.brightness - spikeThreshold) * 90) * grow * (0.85 + 0.15 * flicker);
          context.globalAlpha = 0.35 * light;
          context.drawImage(spikes[star.tint], x - spike / 2, y - spike / 2, spike, spike);
        }
      }

      for (const meteor of meteors) {
        const speed = Math.hypot(meteor.vx, meteor.vy);
        const tailX = meteor.x - (meteor.vx / speed) * meteor.length;
        const tailY = meteor.y - (meteor.vy / speed) * meteor.length;
        const ink = paper ? "rgba(27, 28, 31," : "rgba(240, 244, 255,";
        const gradient = context.createLinearGradient(meteor.x, meteor.y, tailX, tailY);
        gradient.addColorStop(0, `${ink} 0.9)`);
        gradient.addColorStop(0.3, `${ink} 0.35)`);
        gradient.addColorStop(1, `${ink} 0)`);
        context.globalAlpha = Math.sin(meteor.life * Math.PI);
        context.strokeStyle = gradient;
        context.lineWidth = 1.2;
        context.lineCap = "round";
        context.beginPath();
        context.moveTo(meteor.x, meteor.y);
        context.lineTo(tailX, tailY);
        context.stroke();
        context.drawImage(points[3], meteor.x - 4, meteor.y - 4, 8, 8);
      }
      context.globalAlpha = 1;
    };

    const update = (seconds: number) => {
      pointer.x += (pointer.tx - pointer.x) * Math.min(1, seconds * 2.5);
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, seconds * 2.5);

      // Scroll speed: measured each frame, eased so streaks grow and settle smoothly
      const y = window.scrollY;
      const instant = seconds > 0 ? (y - scrolling.last) / seconds : 0;
      scrolling.last = y;
      scrolling.velocity += (instant - scrolling.velocity) * Math.min(1, seconds * 8);

      // Near stars drift toward the viewer: away from the center, slowly brighter, then respawn
      for (let index = 0; index < stars.length; index++) {
        const star = stars[index];
        if (!star.near) continue;
        star.depth += seconds * 0.02;
        star.x += (star.x - 0.5) * seconds * 0.018;
        star.y += (star.y - 0.5) * seconds * 0.018;
        if (star.depth > 1 || star.x < -0.05 || star.x > 1.05 || star.y < -0.05 || star.y > 1.05) {
          stars[index] = { ...createStar(true), depth: 0.55 };
        }
      }

      nextMeteor -= seconds;
      if (nextMeteor <= 0) {
        nextMeteor = 6 + Math.random() * 9;
        const speed = 500 + Math.random() * 400;
        const leftward = Math.random() < 0.5;
        meteors.push({
          x: leftward ? width * (0.5 + Math.random() * 0.6) : width * (Math.random() * 0.5 - 0.1),
          y: height * Math.random() * 0.45,
          vx: (leftward ? -1 : 1) * speed * 0.85,
          vy: speed * 0.4,
          life: 1,
          length: 90 + Math.random() * 120,
        });
      }
      meteors = meteors.filter((meteor) => {
        meteor.x += meteor.vx * seconds;
        meteor.y += meteor.vy * seconds;
        meteor.life -= seconds * 1.3;
        return meteor.life > 0;
      });
    };

    readTheme();
    resize();
    window.addEventListener("resize", resize);

    // Theme toggle: new colors, and the baked layer is redrawn in them
    const themeObserver = new MutationObserver(() => {
      readTheme();
      bakeDust();
      if (still) draw(0);
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    if (still) {
      // Motion off: one frame, redrawn when the page scrolls so the sky still sits right
      const redraw = () => draw(0);
      draw(0);
      window.addEventListener("scroll", redraw, { passive: true });
      return () => {
        window.removeEventListener("resize", resize);
        window.removeEventListener("scroll", redraw);
        themeObserver.disconnect();
      };
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.tx = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let frame = 0;
    let last = 0;
    const loop = (time: number) => {
      frame = requestAnimationFrame(loop);
      // A calm sky only twinkles, which reads the same at 30 fps: skip every other frame then and
      // save battery. Scrolling, a meteor or the mouse moving bring it back to full speed.
      const calm =
        Math.abs(scrolling.velocity) < 4 &&
        window.scrollY === scrolling.last &&
        meteors.length === 0 &&
        Math.abs(pointer.tx - pointer.x) + Math.abs(pointer.ty - pointer.y) < 0.002;
      if (calm && last && time - last < 30) return;
      const seconds = last ? Math.min((time - last) / 1000, 0.05) : 0;
      last = time;
      update(seconds);
      draw(time);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      themeObserver.disconnect();
    };
  }, [still]);

  return <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full" />;
}
