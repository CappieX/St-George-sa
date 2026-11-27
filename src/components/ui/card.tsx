import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type CardProps = HTMLAttributes<HTMLElement> & {
  interactive?: boolean;
};

/** Editorial surface: one radius, one border, one shadow — used everywhere. */
export function Card({ interactive = false, className, ...props }: CardProps) {
  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-card",
        interactive &&
          "transition-[transform,box-shadow,border-color] duration-500 ease-sg-out hover:-translate-y-1 hover:border-heritage-500/60 hover:shadow-raised",
        className,
      )}
      {...props}
    />
  );
}

export function CardMedia({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("relative overflow-hidden bg-charcoal-800", className)} {...props} />
  );
}

export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex flex-1 flex-col gap-3 p-6", className)} {...props} />
  );
}

export function CardMeta({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-1 text-caption font-medium uppercase tracking-[0.1em] text-muted",
        className,
      )}
      {...props}
    />
  );
}

type CardTitleProps = HTMLAttributes<HTMLHeadingElement> & {
  as?: "h2" | "h3" | "h4";
};

export function CardTitle({ as, className, ...props }: CardTitleProps) {
  const Tag = as ?? "h3";
  return (
    <Tag
      className={cn(
        "font-display text-title-sm font-semibold leading-snug text-foreground",
        className,
      )}
      {...props}
    />
  );
}
