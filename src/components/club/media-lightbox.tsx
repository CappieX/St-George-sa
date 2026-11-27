"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { Badge, MediaImage } from "@/components/ui";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { resolveLocalized } from "@/lib/localized";
import type { MediaAsset } from "@/types/content";

type MediaLightboxProps = {
  assets: readonly MediaAsset[];
  locale?: Locale;
  className?: string;
};

const controlClass =
  "inline-flex h-10 w-10 items-center justify-center rounded-pill border border-border text-foreground transition-colors duration-300 ease-sg-out hover:border-heritage-400 hover:text-heritage-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heritage-500";

/**
 * MediaLightbox — the interactive media archive.
 *
 * Each tile is a real button that opens a full-size viewer. The viewer is a
 * native `<dialog>` opened with `showModal()`, which gives a focus trap, an
 * inert background and Escape-to-close for free; ArrowLeft/ArrowRight step
 * through the collection, and focus returns to the triggering tile on close.
 * Captions come from the asset's own alt text and are omitted when absent, so
 * nothing is invented. Assets whose archived copy is missing are listed in a
 * short notice rather than hidden.
 */
export function MediaLightbox({
  assets,
  locale = defaultLocale,
  className,
}: MediaLightboxProps) {
  const dict = getDictionary(locale);
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const total = assets.length;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (index !== null && !dialog.open) dialog.showModal();
    if (index === null && dialog.open) dialog.close();
  }, [index]);

  useEffect(() => {
    if (index === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [index]);

  function step(delta: number) {
    setIndex((value) =>
      value === null || total === 0 ? value : (value + delta + total) % total,
    );
  }

  const hasUnavailable = assets.some((asset) => asset.archivePath === null);

  return (
    <>
      <ul
        className={cn(
          "grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4",
          className,
        )}
      >
        {assets.map((asset, i) => {
          const caption = resolveLocalized(asset.alt, locale);
          const isVideo = asset.kind === "video";
          return (
            <li
              key={asset.id}
              className="group relative overflow-hidden rounded-lg"
            >
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={
                  caption
                    ? `${dict.gallery.open}: ${caption}`
                    : dict.gallery.open
                }
                className="block w-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heritage-500"
              >
                <MediaImage
                  asset={asset}
                  alt={caption ?? dict.gallery.title}
                  aspect="square"
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                  imageClassName="transition-transform duration-700 ease-sg-out group-hover:scale-105"
                />

                <span className="pointer-events-none absolute right-3 top-3">
                  <Badge tone="ink">
                    {isVideo ? dict.gallery.video : dict.gallery.image}
                  </Badge>
                </span>

                {isVideo ? (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-pill bg-heritage-500/90 text-ivory-50 shadow-brand">
                      <Play className="h-5 w-5 translate-x-px" />
                    </span>
                  </span>
                ) : null}

                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal-900/90 to-transparent p-3 pt-8 text-start">
                  <span className="line-clamp-2 text-caption font-medium text-ivory-50">
                    {caption ?? dict.gallery.unavailable}
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      {hasUnavailable ? (
        <p className="mt-4 text-caption text-muted">
          {dict.gallery.unavailableNotice}
        </p>
      ) : null}

      <dialog
        ref={dialogRef}
        onClose={() => setIndex(null)}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            step(-1);
          } else if (event.key === "ArrowRight") {
            event.preventDefault();
            step(1);
          }
        }}
        aria-label={dict.gallery.viewerLabel}
        className="m-auto w-[min(92vw,64rem)] max-w-none rounded-2xl border border-border bg-surface p-0 text-foreground shadow-raised backdrop:bg-charcoal-900/90"
      >
        {index !== null ? (
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
              <span className="font-display text-caption uppercase tracking-[0.16em] text-muted">
                {index + 1} / {total}
              </span>
              <button
                type="button"
                onClick={() => setIndex(null)}
                aria-label={dict.gallery.close}
                className={controlClass}
              >
                <X aria-hidden className="h-5 w-5" />
              </button>
            </div>

            <div className="bg-charcoal-900">
              <MediaImage
                asset={assets[index]}
                alt={
                  resolveLocalized(assets[index].alt, locale) ?? dict.gallery.title
                }
                aspect="video"
                sizes="92vw"
                fallbackLabel={dict.gallery.unavailable}
              />
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label={dict.gallery.previous}
                className={controlClass}
              >
                <ChevronLeft aria-hidden className="h-5 w-5" />
              </button>
              <span className="min-w-0 flex-1 truncate text-center text-body-sm text-muted">
                {resolveLocalized(assets[index].alt, locale) ??
                  dict.gallery.unavailable}
              </span>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label={dict.gallery.next}
                className={controlClass}
              >
                <ChevronRight aria-hidden className="h-5 w-5" />
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
