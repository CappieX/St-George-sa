import Image from "next/image";
import { cn } from "@/lib/cn";

type ClubCrestProps = {
  className?: string;
  title?: string;
  priority?: boolean;
  /** Renders the mark as a decorative watermark, hidden from assistive tech. */
  decorative?: boolean;
};

/**
 * Official Saint George FC crest mark.
 *
 * Uses the club's captured heritage badge consistently across navigation,
 * identity panels, the hero and media fallbacks.
 */
export function ClubCrest({
  className,
  title = "Saint George Sports Club",
  priority = false,
  decorative = false,
}: ClubCrestProps) {
  return (
    <Image
      src="/brand/st-george-logo.png"
      width={440}
      height={490}
      alt={decorative ? "" : title}
      aria-hidden={decorative || undefined}
      priority={priority}
      className={cn("shrink-0 object-contain", className)}
    />
  );
}
