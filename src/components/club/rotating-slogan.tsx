"use client";

import { useEffect, useRef, useState } from "react";

const slogans = [
  { text: "ከትውልድ ወደ ትውልድ", lang: "am" },
  { text: "A Legacy Beyond Generations", lang: "en" },
  { text: "አንድ ክለብ። አንድ ታሪክ።", lang: "am" },
  { text: "One Club. One History.", lang: "en" },
  { text: "የአዲስ አበባ ኩራት", lang: "am" },
  { text: "The Pride of Addis Ababa", lang: "en" },
] as const;

/** Cycles the club's Amharic and English identity lines without changing layout. */
export function RotatingSlogan() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [isTransitioning, setIsTransitioning] = useState(false);
  const activeIndexRef = useRef(0);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => {
      setReducedMotion(preference.matches);
      if (preference.matches) setIsTransitioning(false);
    };
    preference.addEventListener("change", updatePreference);

    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    let updateTimeout: number | undefined;
    let resetTimeout: number | undefined;
    const intervalId = window.setInterval(() => {
      setIsTransitioning(true);
      updateTimeout = window.setTimeout(() => {
        const next = (activeIndexRef.current + 1) % slogans.length;
        activeIndexRef.current = next;
        setActiveIndex(next);
      }, 280);
      resetTimeout = window.setTimeout(() => setIsTransitioning(false), 560);
    }, 3600);

    return () => {
      window.clearInterval(intervalId);
      if (updateTimeout !== undefined) {
        window.clearTimeout(updateTimeout);
      }
      if (resetTimeout !== undefined) {
        window.clearTimeout(resetTimeout);
      }
    };
  }, [reducedMotion]);

  const slogan = slogans[activeIndex];

  return (
    <p
      className={`sg-rotating-slogan${isTransitioning && !reducedMotion ? " is-transitioning" : ""}`}
    >
      <span
        key={slogan.text}
        lang={slogan.lang}
      >
        {slogan.text}
      </span>
    </p>
  );
}
