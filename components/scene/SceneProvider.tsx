"use client";

import dynamic from "next/dynamic";
import type { StaticImageData } from "next/image";
import { useTheme } from "next-themes";
import { createContext, use, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useMotionAllowed } from "@/lib/motion";
import { StarLayer } from "./StarLayer";

// WebGL only runs in the browser
const AsciiScene = dynamic(() => import("@/components/instrument/AsciiScene"), { ssr: false });

export type SceneItem = {
  image: StaticImageData;
  /** e.g. "HidroLink" (or "Marca JH" for the mark) */
  label: string;
  /** e.g. the stack, shown under the label */
  detail: string;
};

type SceneContextValue = {
  items: SceneItem[];
  /** What the hero knob selected (0 = the JH mark) */
  knob: number;
  setKnob: (index: number) => void;
};

const SceneContext = createContext<SceneContextValue | null>(null);

export function useScene() {
  const scene = use(SceneContext);
  if (!scene) throw new Error("useScene must be used inside <SceneProvider>");
  return scene;
}

let webglSupport: boolean | undefined;

/** Whether this browser can draw WebGL at all (checked once, then remembered). */
function canUseWebGL() {
  if (webglSupport === undefined) {
    try {
      const canvas = document.createElement("canvas");
      webglSupport = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
}

/** false on the server and on the first paint, then the real answer in the browser. */
function useWebGL() {
  return useSyncExternalStore(
    () => () => {},
    canUseWebGL,
    () => false,
  );
}

/**
 * The page's screen, in three layers, all under the content:
 * 1. the screen color, fixed behind the whole page;
 * 2. the 3D scene (the knob's choice rendered in ASCII), which belongs to the top of the page:
 *    it is one viewport tall and scrolls away with the hero instead of following the reader,
 *    and stops rendering once it is out of view;
 * 3. the starry sky, fixed, over both (StarLayer handles its own scroll parallax).
 */
/**
 * The 3D screen draws each picture at most 1024px wide, so it asks Next.js image optimizer for a
 * 1080px WebP instead of the original (2880px JPGs of ~500 KB each). SVGs are already tiny.
 */
const screenTexture = (src: string) =>
  src.endsWith(".svg") ? src : `/_next/image?url=${encodeURIComponent(src)}&w=1080&q=75`;

export function SceneProvider({ items, children }: { items: SceneItem[]; children: React.ReactNode }) {
  const [knob, setKnob] = useState(0);
  const [inView, setInView] = useState(true);
  const stage = useRef<HTMLDivElement>(null);
  const motion = useMotionAllowed();
  const webgl = useWebGL();
  const { resolvedTheme } = useTheme();

  // Stop drawing the 3D scene once it has scrolled off the top
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <SceneContext value={{ items, knob, setKnob }}>
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-screen" />
      <div ref={stage} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-svh">
        {webgl && (
          <AsciiScene
            images={items.map((item) => screenTexture(item.image.src))}
            index={knob}
            still={!motion}
            paused={!inView}
            dim={0}
            paper={resolvedTheme === "light"}
          />
        )}
      </div>
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <StarLayer still={!motion} />
      </div>
      {children}
    </SceneContext>
  );
}
