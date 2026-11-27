import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "ink";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex select-none items-center justify-center gap-2 rounded-pill font-semibold transition-[background-color,color,box-shadow,transform,border-color] duration-300 ease-sg-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heritage-500 disabled:pointer-events-none disabled:opacity-60 active:translate-y-px";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-heritage-500 text-ivory-50 shadow-brand hover:bg-heritage-600",
  secondary: "bg-club-400 text-charcoal-900 shadow-card hover:bg-club-300",
  outline:
    "border border-border bg-transparent text-foreground hover:border-heritage-500 hover:text-heritage-600",
  ghost: "bg-transparent text-foreground hover:bg-surface-muted",
  ink: "bg-charcoal-900 text-ivory-100 hover:bg-charcoal-800",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-caption",
  md: "h-11 px-6 text-body-sm",
  lg: "h-14 px-8 text-body",
};

/** Shared class recipe so links and buttons render identically. */
export function buttonClass(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
): string {
  return cn(base, variants[variant], sizes[size], className);
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClass(variant, size, className)}
      {...props}
    />
  );
}
