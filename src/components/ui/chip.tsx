import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type ChipProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  active?: boolean;
};

/** Filter/segment chip. Announces its pressed state to assistive tech. */
export function Chip({ active = false, className, type = "button", ...props }: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={active}
      className={cn(
        "inline-flex h-9 items-center rounded-pill border px-4 text-caption font-semibold transition-colors duration-300 ease-sg-out",
        active
          ? "border-heritage-500 bg-heritage-500 text-ivory-50"
          : "border-border bg-surface text-foreground hover:border-heritage-300 hover:text-heritage-600",
        className,
      )}
      {...props}
    />
  );
}
