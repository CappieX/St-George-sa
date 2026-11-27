import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type SectionHeadingProps = {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  align?: "start" | "center";
  tone?: "light" | "dark" | "inherit";
  headingLevel?: "h1" | "h2" | "h3";
  id?: string;
  className?: string;
};

const toneClasses = {
  light: { eyebrow: "text-heritage-600", title: "text-charcoal-900", body: "text-muted" },
  dark: { eyebrow: "text-club-400", title: "text-ivory-50", body: "text-charcoal-100/80" },
  inherit: { eyebrow: "", title: "", body: "" },
} as const;

/**
 * Section framing primitive. The short heritage→gold rule beneath the eyebrow
 * is the recurring editorial signature of the system.
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "start",
  tone = "light",
  headingLevel = "h2",
  id,
  className,
}: SectionHeadingProps) {
  const Heading = headingLevel;
  const palette = toneClasses[tone];

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" && "items-center text-center",
        action && "sm:flex-row sm:items-end sm:justify-between sm:gap-8",
        className,
      )}
    >
      <div
        className={cn(
          "flex max-w-2xl flex-col gap-3",
          align === "center" && "items-center",
        )}
      >
        {eyebrow ? (
          <span
            className={cn(
              "flex items-center gap-3 text-micro font-semibold uppercase tracking-[0.18em]",
              palette.eyebrow,
            )}
          >
            <span aria-hidden className="club-rule h-px w-8" />
            {eyebrow}
          </span>
        ) : null}
        <Heading
          id={id}
          className={cn(
            "font-display text-heading font-bold tracking-[-0.01em] sm:text-display-sm",
            palette.title,
          )}
        >
          {title}
        </Heading>
        {description ? (
          <p className={cn("text-body-lg", palette.body)}>{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
