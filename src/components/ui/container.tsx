import type { ElementType, HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type ContainerProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  size?: "narrow" | "default" | "wide";
};

const sizes: Record<NonNullable<ContainerProps["size"]>, string> = {
  narrow: "max-w-3xl",
  default: "max-w-6xl",
  wide: "max-w-[88rem]",
};

/** Centred, gutter-aware page container. Every section aligns to this width. */
export function Container({
  as,
  size = "default",
  className,
  ...props
}: ContainerProps) {
  const Tag = as ?? "div";
  return (
    <Tag
      className={cn(
        "mx-auto w-full px-[var(--spacing-gutter)]",
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
