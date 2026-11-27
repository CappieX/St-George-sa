"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { mediaSrc } from "@/lib/media";
import type { MediaAsset } from "@/types/content";
import { ClubCrest } from "./club-crest";

export type MediaAspect = "video" | "square" | "portrait" | "wide" | "tall";

const aspectClass: Record<MediaAspect, string> = {
  video: "aspect-video",
  square: "aspect-square",
  portrait: "aspect-[3/4]",
  wide: "aspect-[16/10]",
  tall: "aspect-[4/5]",
};

type MediaImageProps = {
  asset: MediaAsset | null | undefined;
  alt: string;
  aspect?: MediaAspect;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
  /** Label shown on the branded placeholder when no copy can be rendered. */
  fallbackLabel?: string;
};

/**
 * The single image primitive for the system.
 *
 * Archived assets are resolved through `mediaSrc`; when an asset is absent, or
 * its copy fails to load, a branded crest placeholder is shown instead of a
 * broken image. This keeps the "referenced but not archived" media from the
 * migration report from leaking into the interface as broken frames.
 */
export function MediaImage({
  asset,
  alt,
  aspect = "video",
  sizes = "(min-width: 1024px) 33vw, 100vw",
  priority = false,
  className,
  imageClassName,
  fallbackLabel,
}: MediaImageProps) {
  const src = mediaSrc(asset);
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-charcoal-800",
        aspectClass[aspect],
        className,
      )}
    >
      {src && !failed ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          onError={() => setFailed(true)}
          className={cn("object-cover", imageClassName)}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-charcoal-800 to-charcoal-900 text-charcoal-300">
          <ClubCrest className="h-10 w-auto opacity-70" />
          <span className="max-w-[80%] text-center text-micro uppercase tracking-[0.14em]">
            {fallbackLabel ?? alt}
          </span>
        </div>
      )}
    </div>
  );
}
