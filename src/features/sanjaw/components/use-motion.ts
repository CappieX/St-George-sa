"use client";

import { useCallback, useState, useSyncExternalStore } from "react";

const STORAGE_KEY = "sanjaw-motion";

const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of listeners) listener();
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Stored choice wins; otherwise follow the operating-system setting. */
function readEnabled(): boolean {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === "on") return true;
  if (stored === "off") return false;
  return !prefersReducedMotion();
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  reduced.addEventListener("change", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    reduced.removeEventListener("change", onChange);
    window.removeEventListener("storage", onChange);
  };
}

/**
 * Motion preference for the Sanjaw widget.
 *
 * The saved choice overrides the operating-system reduced-motion setting. The
 * preference is read from an external store rather than an effect, so it never
 * triggers a cascading render. Pause is temporary and is not persisted.
 */
export function useSanjawMotion() {
  const enabled = useSyncExternalStore(subscribe, readEnabled, () => false);
  const [paused, setPaused] = useState(false);

  const toggleEnabled = useCallback(() => {
    const next = !readEnabled();
    if (!next) setPaused(false);
    window.localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
    notify();
  }, []);

  return {
    enabled,
    paused,
    /** True when decorative motion should run. */
    motion: enabled && !paused,
    toggleEnabled,
    togglePaused: () => setPaused((value) => !value),
  };
}
