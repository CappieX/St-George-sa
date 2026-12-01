"use client";

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";

type FooterRevealProps = {
  children: ReactNode;
};

export function FooterReveal({ children }: FooterRevealProps) {
  const revealRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reveal = revealRef.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!reveal || reducedMotion.matches) return;

    let frame: number | null = null;
    let previousRadius = "";

    const updateReveal = () => {
      frame = null;

      const bounds = reveal.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      // The reveal starts precisely as the footer reaches the viewport's
      // bottom edge and finishes before its top reaches the viewport's top.
      // That gives the circle enough scroll distance to be clearly visible.
      const progress = Math.min(
        1,
        Math.max(0, (viewportHeight - bounds.top) / (viewportHeight * 0.72)),
      );
      const easedProgress = 1 - (1 - progress) ** 3;
      // The origin is the footer's top centre, which is the bottom centre of
      // the viewport at the moment the reveal begins. This radius reaches both
      // lower corners, including on tall mobile footers.
      const maximumRadius = Math.hypot(bounds.width / 2, bounds.height) + 2;
      const radius = `${Math.max(14, maximumRadius * easedProgress).toFixed(1)}px`;

      if (radius !== previousRadius) {
        reveal.style.setProperty("--sg-footer-reveal-radius", radius);
        previousRadius = radius;
      }
      reveal.dataset.footerRevealReady = "true";
    };

    const scheduleUpdate = () => {
      if (frame === null) frame = window.requestAnimationFrame(updateReveal);
    };

    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(reveal);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    scheduleUpdate();

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      resizeObserver.disconnect();
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={revealRef} className="sg-footer-reveal">
      {children}
    </div>
  );
}
