"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

/** Glyphs from empty to dense: the screen's whole "palette" is this ramp. */
const ramp = " .,:;-=+*#%@";

/** Size of one character cell, in CSS pixels: the JH mark, and the (finer) project screenshots. */
const cellWidth = 5;
const cellHeight = 9;
const projectCellWidth = 4;
const projectCellHeight = 7;

/** How much of the real picture shows behind the glyphs: a hint for the mark, more for screenshots so their text reads. */
const markBackdrop = 0.22;
const projectBackdrop = 0.55;

type AsciiSceneProps = {
  /** Image URLs: index 0 is the JH mark, the rest are projects */
  images: string[];
  index: number;
  /** Stop the idle sway and the transitions (reduced motion) */
  still: boolean;
  /** Pause rendering entirely (screen scrolled out of view) */
  paused: boolean;
  /** 0 = full brightness, 1 = almost dark (behind reading sections) */
  dim: number;
  /** Light theme: draw in ink on paper instead of phosphor on glass */
  paper: boolean;
};

/** sRGB hex -> plain 0..1 numbers, kept in sRGB on purpose (the shader writes them out as-is). */
function hexToVector(hex: string) {
  const value = parseInt(hex.replace("#", ""), 16);
  return new THREE.Vector3(((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255);
}

/** Draws every glyph of the ramp side by side into one texture (the "font" the shader samples). */
function createGlyphAtlas() {
  const cell = { width: 48, height: 80 };
  const canvas = document.createElement("canvas");
  canvas.width = cell.width * ramp.length;
  canvas.height = cell.height;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#000";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#fff";
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-legend").trim() || "monospace";
  context.font = `500 ${cell.height * 0.7}px ${family}, monospace`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  [...ramp].forEach((glyph, position) => context.fillText(glyph, position * cell.width + cell.width / 2, cell.height / 2));
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * For each character cell: read the 3D render at five points, pick the glyph with that much
 * "ink" and draw it in the picture's own color (lightly: mixed with the phosphor), over a
 * faint version of the picture. Density carries the shape, color says what you are looking at.
 */
const fragmentShader = /* glsl */ `
  uniform sampler2D sceneTexture;
  uniform sampler2D glyphTexture;
  uniform vec2 resolution;
  uniform vec2 cell;
  uniform float glyphCount;
  uniform vec3 ink;
  uniform vec3 glass;
  uniform vec3 paperColor;
  uniform vec3 paperInk;
  uniform float paper;     // 0 = phosphor on glass, 1 = ink on paper
  uniform float dim;       // 0 = full, 1 = mostly dark
  uniform float tint;      // 0 = pure phosphor glyphs, 1 = glyphs in the picture's color
  uniform float backdrop;  // how much of the picture shows behind the glyphs
  uniform float power;     // 0 -> 1 while the screen powers on (a scan from top to bottom)
  uniform float noise;     // 1 right after the knob turns, fading to 0 (static burst)
  uniform float time;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec2 pixel = vUv * resolution;
    vec2 cellIndex = floor(pixel / cell);
    vec2 center = (cellIndex + 0.5) * cell / resolution;
    vec2 quarter = cell * 0.25 / resolution;
    vec3 luma = vec3(0.299, 0.587, 0.114);

    // Five taps per cell: the average keeps tone and color, the brightest tap keeps thin
    // details (text strokes, UI lines) that a single center sample would fall between
    vec4 ta = texture2D(sceneTexture, center);
    vec4 tb = texture2D(sceneTexture, center + vec2(-quarter.x, -quarter.y));
    vec4 tc = texture2D(sceneTexture, center + vec2(quarter.x, -quarter.y));
    vec4 td = texture2D(sceneTexture, center + vec2(-quarter.x, quarter.y));
    vec4 te = texture2D(sceneTexture, center + vec2(quarter.x, quarter.y));
    // Alpha says where the picture is at all (its edges fade out): outside it, the screen is empty
    float presence = (ta.a + tb.a + tc.a + td.a + te.a) / 5.0;
    vec3 a = ta.rgb;
    vec3 b = tb.rgb;
    vec3 c = tc.rgb;
    vec3 d = td.rgb;
    vec3 e = te.rgb;
    vec3 average = (a + b + c + d + e) / max(5.0 * presence, 0.001);
    float peak = max(dot(a, luma), max(max(dot(b, luma), dot(c, luma)), max(dot(d, luma), dot(e, luma))));
    float brightness = clamp(pow(max(dot(average, luma) * 1.15, peak * 0.8), 0.75) * 1.05, 0.0, 1.0);

    // The render target is linear light: back to display values for color
    vec3 color = pow(clamp(average, 0.0, 1.0), vec3(1.0 / 2.2));

    // Power-on: rows below the scan line are dark; a band of static rides just above it
    float row = 1.0 - vUv.y;
    float scan = power * 1.15;
    float lit = step(row, scan);
    float flicker = hash(cellIndex + floor(time * 24.0));
    float band = smoothstep(scan - 0.12, scan, row) * lit;
    brightness = mix(brightness, flicker, band * 0.9) * lit;
    // Static burst: random glyphs over the picture, fading out
    brightness = mix(brightness, flicker * 0.9, noise * step(1.0 - noise * 0.8, flicker + 0.15));

    // On paper, ink goes where the picture is dark (a drawing), capped so pages stay light
    float density = mix(brightness, (1.0 - brightness) * 0.8 * lit, paper);
    density *= (1.0 - dim * 0.75) * smoothstep(0.2, 0.7, presence);

    float glyph = floor(density * (glyphCount - 0.001));
    vec2 inCell = fract(pixel / cell);
    float coverage = texture2D(glyphTexture, vec2((glyph + inCell.x) / glyphCount, inCell.y)).r;

    // Glyph color: phosphor tinted toward the picture's color (a light touch, kept bright)
    vec3 phosphor = ink * mix(0.55, 1.0, brightness);
    vec3 colored = color * 1.25 + 0.08;
    vec3 glowGlyph = mix(phosphor, colored, tint);
    vec3 inkGlyph = mix(paperInk, color * 0.7, tint * 0.6);
    vec3 glyphColor = mix(glowGlyph, inkGlyph, paper);
    // Behind the glyphs, the picture itself, faint (and only where the screen is on)
    vec3 ground = mix(glass, paperColor, paper);
    float show = backdrop * lit * (1.0 - noise * 0.6) * (1.0 - dim * 0.8) * smoothstep(0.35, 0.9, presence);
    vec3 base = mix(ground, color, show * mix(1.0, 0.6, paper));
    // Dimmed glyphs fade toward the ground as well
    glyphColor = mix(glyphColor, ground, dim * 0.55);
    gl_FragColor = vec4(mix(base, glyphColor, coverage), 1.0);
  }
`;

/** Builds the full-screen quad that redraws the 3D render as glyphs. */
function createAsciiPass(sceneTexture: THREE.Texture) {
  const styles = getComputedStyle(document.documentElement);
  const color = (name: string, fallback: string) => hexToVector(styles.getPropertyValue(name).trim() || fallback);
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      sceneTexture: { value: sceneTexture },
      glyphTexture: { value: createGlyphAtlas() },
      resolution: { value: new THREE.Vector2(1, 1) },
      cell: { value: new THREE.Vector2(cellWidth, cellHeight) },
      glyphCount: { value: ramp.length },
      ink: { value: color("--p-color-phosphor-100", "#ece8dd") },
      paperColor: { value: color("--p-color-bone-50", "#f5f2eb") },
      paperInk: { value: color("--p-color-ink-900", "#1b1c1f") },
      paper: { value: 0 },
      dim: { value: 0 },
      tint: { value: 0.7 },
      backdrop: { value: markBackdrop },
      glass: { value: color("--p-color-glass-950", "#090b0c") },
      power: { value: 1 },
      noise: { value: 0 },
      time: { value: 0 },
    },
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  const quadScene = new THREE.Scene();
  quadScene.add(quad);
  return { material, quadScene, quadCamera: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
}

type AsciiPassProps = {
  still: boolean;
  dim: number;
  paper: boolean;
  /** Returns the current static-burst strength (0..1) after letting it fade by `seconds` */
  readNoise: (seconds: number) => number;
  /** Whether the picture on screen right now is a project screenshot (sharper settings) */
  readProject: () => boolean;
};

/** Takes over R3F's render loop: scene -> offscreen texture -> ASCII quad on screen. */
function AsciiPass({ still, readNoise, readProject, dim, paper }: AsciiPassProps) {
  const { gl, scene, camera, size, invalidate } = useThree();
  // Three.js objects are mutated every frame, so they live in refs (created once, lazily)
  const target = useRef<THREE.WebGLRenderTarget | null>(null);
  const pass = useRef<ReturnType<typeof createAsciiPass> | null>(null);

  useEffect(() => {
    target.current = new THREE.WebGLRenderTarget(1, 1);
    pass.current = createAsciiPass(target.current.texture);
    invalidate();
    return () => {
      target.current?.dispose();
      pass.current?.material.dispose();
      (pass.current?.material.uniforms.glyphTexture.value as THREE.Texture | undefined)?.dispose();
      target.current = null;
      pass.current = null;
    };
  }, [invalidate]);

  // Without a running loop (motion off), draw a fresh frame when the section or theme changes
  useEffect(() => {
    invalidate();
  }, [dim, paper, still, invalidate]);

  // With motion on, the screen powers on: at first load and whenever motion is switched back on
  useEffect(() => {
    if (!still && pass.current) pass.current.material.uniforms.power.value = 0;
  }, [still]);

  // Priority 1: R3F stops drawing on its own and we draw both passes
  useFrame(({ clock }, delta) => {
    const renderTarget = target.current;
    const ascii = pass.current;
    if (!renderTarget || !ascii) return;

    // Keep the offscreen texture and the cell size in device pixels
    const ratio = gl.getPixelRatio();
    const width = Math.round(size.width * ratio);
    const height = Math.round(size.height * ratio);
    if (renderTarget.width !== width || renderTarget.height !== height) {
      renderTarget.setSize(width, height);
      ascii.material.uniforms.resolution.value.set(width, height);
    }

    const uniforms = ascii.material.uniforms;
    // Screenshots get a finer glyph grid and more of the real picture behind it, so they read;
    // the grid switches at the swap (hidden by the static burst), the backdrop eases
    const project = readProject();
    uniforms.cell.value.set(
      (project ? projectCellWidth : cellWidth) * ratio,
      (project ? projectCellHeight : cellHeight) * ratio,
    );
    const backdrop = project ? projectBackdrop : markBackdrop;
    uniforms.backdrop.value += (backdrop - uniforms.backdrop.value) * (still ? 1 : Math.min(1, delta * 6));
    if (still) {
      uniforms.power.value = 1;
      uniforms.noise.value = 0;
    } else {
      // Power-on takes 1.4s; the static burst fades in about half a second
      uniforms.power.value = Math.min(1, uniforms.power.value + delta / 1.4);
      uniforms.noise.value = readNoise(delta);
    }
    uniforms.time.value = clock.elapsedTime;
    uniforms.paper.value = paper ? 1 : 0;
    // Ease the dimming so section changes fade instead of snapping
    uniforms.dim.value += (dim - uniforms.dim.value) * (still ? 1 : Math.min(1, delta * 3));

    gl.setRenderTarget(renderTarget);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    gl.render(ascii.quadScene, ascii.quadCamera);
  }, 1);

  return null;
}

/** The colors and the (smoothed) height of one picture, ready for the relief. */
type ScreenPicture = { map: THREE.CanvasTexture; relief: THREE.CanvasTexture; mark: boolean };

/** Copies a canvas through a CSS filter (used for blur and color treatment). */
function filtered(source: HTMLCanvasElement, filter: string) {
  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  const context = canvas.getContext("2d")!;
  context.filter = filter;
  context.drawImage(source, 0, 0);
  return canvas;
}

/**
 * Prepares a picture for the screen, at most 1024px wide (plenty for the glyph grid):
 * - the JH mark (the square favicon drawing) is kept exactly as drawn: its own colors, and its
 *   rounded corners are already transparent, so it floats on the screen as the icon does;
 * - screenshots keep their colors (pushed a little, so you can tell the projects apart) and
 *   fade out at their edges.
 * The relief is shaped by a blurred copy, so small bright details cannot spike out of the
 * surface; on the mark, the white letters rise above the blue tile.
 */
function toScreenPicture(texture: THREE.Texture): ScreenPicture {
  const image = texture.image as HTMLImageElement;
  const width = Math.min(image.width, 1024);
  const height = Math.round((image.height / image.width) * width);
  const mark = width / height < 1.3;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  // The mark keeps its own colors, only lifted: its navy tile is too dark to draw glyphs
  context.filter = mark ? "brightness(1.7) saturate(1.15)" : "saturate(1.3) contrast(1.08)";
  context.drawImage(image, 0, 0, width, height);
  context.filter = "none";

  if (!mark) {
    // Screenshot edges melt into the screen on all four sides
    context.globalCompositeOperation = "destination-in";
    const fades: [number, number, number, number][] = [
      [0, 0, width * 0.08, 0],
      [width, 0, width * 0.92, 0],
      [0, 0, 0, height * 0.1],
      [0, height, 0, height * 0.9],
    ];
    for (const [x0, y0, x1, y1] of fades) {
      const edge = context.createLinearGradient(x0, y0, x1, y1);
      edge.addColorStop(0, "transparent");
      edge.addColorStop(1, "#000");
      context.fillStyle = edge;
      context.fillRect(0, 0, width, height);
    }
    context.globalCompositeOperation = "source-over";
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const relief = new THREE.CanvasTexture(filtered(canvas, mark ? "blur(6px)" : "blur(4px)"));
  return { map, relief, mark };
}

/**
 * The subject: the current image laid on a dense plane and pushed out by its own brightness
 * (a relief), lit from the top left, leaning toward the mouse. Changing image flattens the
 * relief, swaps the picture and raises it again.
 */
function Relief({
  images,
  index,
  still,
  onSwap,
}: Pick<AsciiSceneProps, "images" | "index" | "still"> & { onSwap: (project: boolean) => void }) {
  const loaded = useTexture(images);
  const pictures = useMemo(() => loaded.map(toScreenPicture), [loaded]);
  const mesh = useRef<THREE.Mesh>(null);
  const material = useRef<THREE.MeshStandardMaterial>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const state = useRef({ shown: index, height: 1 });
  const { viewport, invalidate } = useThree();

  useEffect(
    () => () =>
      pictures.forEach((picture) => {
        picture.map.dispose();
        picture.relief.dispose();
      }),
    [pictures],
  );

  // Mouse anywhere on the page steers the relief a little
  useEffect(() => {
    if (still) return;
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [still]);

  // Reduced motion: no flatten/raise transition, just swap and draw one frame
  useEffect(() => {
    if (still) {
      state.current = { shown: index, height: 1 };
      onSwap(!pictures[index].mark);
      invalidate();
    }
  }, [index, still, invalidate, onSwap, pictures]);

  useFrame(({ clock }, delta) => {
    const current = state.current;
    const target = current.shown === index ? 1 : 0;
    current.height += (target - current.height) * Math.min(1, delta * 7);
    if (current.shown !== index && current.height < 0.04) {
      current.shown = index;
      // The new picture arrives through a burst of static
      onSwap(!pictures[index].mark);
    }

    const picture = pictures[current.shown];
    const surface = material.current;
    const plane = mesh.current;
    if (!surface || !plane) return;
    if (surface.map !== picture.map) {
      surface.map = picture.map;
      surface.displacementMap = picture.relief;
      surface.needsUpdate = true;
    }
    // A gentle relief: enough to read as 3D, shallow enough that nothing balloons toward you
    const { mark } = picture;
    // Screenshots stay nearly flat: depth there only warps the text
    surface.displacementScale = (mark ? 0.2 : 0.03) * current.height;

    // Fit the picture inside the screen, keeping its proportions
    const image = picture.map.image as { width: number; height: number };
    const aspect = image.width / image.height;
    // Phones (portrait): the picture takes the upper half, full width, and the name sits below it.
    // Wide screens: it fills the open middle, between the name and the control column.
    const portrait = viewport.width < viewport.height;
    const fit = portrait
      ? Math.min((viewport.width * (mark ? 0.9 : 1.1)) / aspect, viewport.height * 0.46)
      : mark
        ? viewport.height * 0.68
        : Math.min((viewport.width * 0.49) / aspect, viewport.height * 0.72);
    plane.scale.set(fit * aspect, fit, 1);
    plane.position.x = portrait ? 0 : mark ? viewport.width * 0.04 : -viewport.width * 0.015;
    plane.position.y = portrait ? viewport.height * 0.19 : -viewport.height * 0.03;

    const sway = still ? 0 : Math.sin(clock.elapsedTime * 0.5) * 0.06;
    // The mark turns more than screenshots: it is a solid object; screenshots stay readable
    const turn = mark ? 0.45 : 0.18;
    plane.rotation.y += (pointer.current.x * turn + sway - plane.rotation.y) * Math.min(1, delta * 4);
    plane.rotation.x += (pointer.current.y * turn * 0.6 - 0.04 - plane.rotation.x) * Math.min(1, delta * 4);
  });

  return (
    <mesh ref={mesh} position={[0, 0, -0.2]}>
      <planeGeometry args={[1, 1, 220, 220]} />
      <meshStandardMaterial ref={material} roughness={0.8} metalness={0} transparent />
    </mesh>
  );
}

/** The WebGL scene inside the instrument's screen. */
export default function AsciiScene({ images, index, still, paused, dim, paper }: AsciiSceneProps) {
  // Strength of the static burst; Relief sets it when the picture changes, the pass fades it
  const noise = useRef(0);
  // Whether a project screenshot is on screen (sharper glyph settings); set at each swap
  const project = useRef(false);
  const burst = (isProject: boolean) => {
    noise.current = still ? 0 : 1;
    project.current = isProject;
  };
  const readProject = () => project.current;
  const readNoise = (seconds: number) => {
    noise.current = Math.max(0, noise.current - seconds * 2.2);
    return noise.current;
  };
  return (
    <Canvas
      aria-hidden
      dpr={[1, 2]}
      frameloop={paused ? "never" : still ? "demand" : "always"}
      camera={{ position: [0, 0, 2.4], fov: 40 }}
      gl={{ antialias: false, powerPreference: "low-power" }}
      className="absolute! inset-0"
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[-2, 2.5, 3]} intensity={2.2} />
      <Suspense fallback={null}>
        <Relief images={images} index={index} still={still} onSwap={burst} />
      </Suspense>
      <AsciiPass still={still} readNoise={readNoise} readProject={readProject} dim={dim} paper={paper} />
    </Canvas>
  );
}
