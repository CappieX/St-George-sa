"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export function ScrollProgressBar() {
  const progressRef = useRef<HTMLSpanElement>(null);
  const scheduleUpdateRef = useRef<(() => void) | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    let frame: number | null = null;

    const updateProgress = () => {
      frame = null;

      const documentHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight,
      );
      const maxScroll = documentHeight - window.innerHeight;
      const progress =
        maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;

      progressRef.current?.style.setProperty("transform", `scaleX(${progress})`);
    };

    const scheduleUpdate = () => {
      if (frame === null) frame = window.requestAnimationFrame(updateProgress);
    };

    scheduleUpdateRef.current = scheduleUpdate;
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(document.documentElement);
    resizeObserver.observe(document.body);

    const mutationObserver = new MutationObserver(scheduleUpdate);
    mutationObserver.observe(document.body, {
      childList: true,
      characterData: true,
      subtree: true,
    });

    scheduleUpdate();

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      if (frame !== null) window.cancelAnimationFrame(frame);
      scheduleUpdateRef.current = null;
    };
  }, []);

  useEffect(() => {
    scheduleUpdateRef.current?.();
  }, [pathname]);

  return (
    <div className="sg-scroll-progress" aria-hidden="true">
      <span ref={progressRef} className="sg-scroll-progress__fill" />
    </div>
  );
}
