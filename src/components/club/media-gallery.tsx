import Link from "next/link";
import { Images } from "lucide-react";
import {
  Card,
  Container,
  SectionHeading,
  buttonClass,
} from "@/components/ui";
import { mediaAssets } from "@/data/media";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { localePath, routePaths } from "@/lib/routes";
import type { MediaAsset } from "@/types/content";
import { MediaLightbox } from "./media-lightbox";

/** Photos and clips only; flags, logos and placeholders are not gallery media. */
const galleryMedia: readonly MediaAsset[] = mediaAssets.filter(
  (asset) => asset.kind === "image" || asset.kind === "video",
);

type MediaGalleryProps = {
  locale?: Locale;
  assets?: readonly MediaAsset[];
  limit?: number;
  id?: string;
  className?: string;
};

/**
 * MediaGallery — the visual archive.
 *
 * A dense, responsive grid of captured stills and clips. Interaction (open,
 * step, close, keyboard) is delegated to `MediaLightbox`, which renders each
 * tile as a real button over a native modal viewer. Assets whose archived copy
 * cannot render degrade to the branded crest placeholder inside `MediaImage`,
 * so broken references never show as broken frames.
 */
export function MediaGallery({
  locale = defaultLocale,
  assets = galleryMedia,
  limit = 8,
  id,
  className,
}: MediaGalleryProps) {
  const dict = getDictionary(locale);
  const visible = assets.slice(0, limit);

  return (
    <section id={id} className={cn("bg-background py-section", className)}>
      <Container size="wide" className="flex flex-col gap-12">
        <SectionHeading
          eyebrow={dict.gallery.eyebrow}
          title={dict.gallery.title}
          description={dict.gallery.description}
          action={
            <Link
              href={localePath(locale, routePaths.media)}
              className={buttonClass("outline", "md")}
            >
              {dict.actions.viewAll}
            </Link>
          }
        />

        {visible.length > 0 ? (
          <MediaLightbox assets={visible} locale={locale} />
        ) : (
          <Card className="items-center gap-3 border-dashed p-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-pill bg-surface-muted text-muted">
              <Images aria-hidden className="h-5 w-5" />
            </span>
            <p className="text-body-sm text-muted">{dict.gallery.empty}</p>
          </Card>
        )}
      </Container>
    </section>
  );
}
