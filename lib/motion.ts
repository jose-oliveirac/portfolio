"use client";

import { useSyncExternalStore } from "react";

/**
 * Motion preference. By default the site follows the OS "reduce motion" setting; the visitor
 * can override it with the Motion key ("on" or "off"), remembered in localStorage.
 * The choice is mirrored on <html data-motion="on|off"> so CSS can follow it too.
 */
export type MotionChoice = "on" | "off" | null;

const storageKey = "motion";
const changeEvent = "motion-change";
const query = "(prefers-reduced-motion: reduce)";

function readChoice(): MotionChoice {
  try {
    const value = localStorage.getItem(storageKey);
    return value === "on" || value === "off" ? value : null;
  } catch {
    return null;
  }
}

/** True when animations should run: the visitor's choice, else the OS setting. */
function getMotionAllowed() {
  const choice = readChoice();
  if (choice) return choice === "on";
  return !window.matchMedia(query).matches;
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", onChange);
  window.addEventListener(changeEvent, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    media.removeEventListener("change", onChange);
    window.removeEventListener(changeEvent, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Whether animations are allowed right now. On the server, assumes yes. */
export function useMotionAllowed() {
  return useSyncExternalStore(subscribe, getMotionAllowed, () => true);
}

/** Turns animations on or off for this visitor (and tells every listener). */
export function setMotionAllowed(allowed: boolean) {
  try {
    localStorage.setItem(storageKey, allowed ? "on" : "off");
  } catch {
    // Private mode: the choice just won't be remembered
  }
  document.documentElement.dataset.motion = allowed ? "on" : "off";
  window.dispatchEvent(new Event(changeEvent));
}

