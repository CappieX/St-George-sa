import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type StatProps = {
  value: ReactNode;
  label: string;
  hint?: string;
  tone?: "light" | "dark";
  className?: string;
};

/** A single figure with its label — used for club facts and match numbers. */
export function Stat({ value, label, hint, tone = "light", className }: StatProps) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <span
        className={cn(
          "font-display text-display-sm font-bold tabular-nums tracking-[-0.02em]",
          tone === "light" ? "text-heritage-600" : "text-club-400",
        )}
      >
        {value}
      </span>
      <span
        className={cn(
          "text-micro font-semibold uppercase tracking-[0.16em]",
          tone === "light" ? "text-muted" : "text-charcoal-100/70",
        )}
      >
        {label}
      </span>
      {hint ? (
        <span
          className={cn(
            "text-caption",
            tone === "light" ? "text-muted" : "text-charcoal-100/60",
          )}
        >
          {hint}
        </span>
      ) : null}
    </div>
  );
}
