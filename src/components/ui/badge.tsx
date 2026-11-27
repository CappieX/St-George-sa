import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone =
  | "neutral"
  | "heritage"
  | "yellow"
  | "gold"
  | "outline"
  | "ink";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-surface-muted text-foreground",
  heritage: "bg-heritage-500 text-ivory-50",
  yellow: "bg-club-400 text-charcoal-900",
  gold: "bg-gold-500/15 text-gold-300",
  outline: "border border-border text-muted",
  ink: "bg-charcoal-900/80 text-ivory-100 ring-1 ring-ivory-100/15 backdrop-blur-sm",
};

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: BadgeTone;
};

/** Small, uppercase status/label pill. */
export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-micro font-semibold uppercase tracking-[0.14em]",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
