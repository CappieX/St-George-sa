import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * A single crumb. `href` is omitted for the current (trailing) page, which is
 * rendered as plain text and marked `aria-current="page"`.
 */
export type BreadcrumbItem = {
  label: string;
  href?: string;
};

type BreadcrumbProps = {
  items: readonly BreadcrumbItem[];
  /** Accessible name for the breadcrumb landmark (localized). */
  label: string;
  className?: string;
};

/**
 * Breadcrumb — the trail back up the route hierarchy.
 *
 * Renders a semantic `<nav>` wrapping an ordered list, so assistive technology
 * announces it as a navigational aid distinct from the primary navigation. The
 * final crumb carries `aria-current="page"`; every other crumb links to its
 * ancestor route. The component renders nothing for an empty trail.
 */
export function Breadcrumb({ items, label, className }: BreadcrumbProps) {
  if (items.length === 0) return null;

  return (
    <nav aria-label={label} className={cn("text-body-sm", className)}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li
              key={`${index}-${item.href ?? item.label}`}
              className="flex items-center gap-2"
            >
              {index > 0 ? (
                <ChevronRight
                  aria-hidden
                  className="h-3.5 w-3.5 shrink-0 text-muted"
                />
              ) : null}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="rounded-xs text-muted transition-colors duration-300 ease-sg-out hover:text-heritage-600"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={cn(
                    isLast ? "font-medium text-foreground" : "text-muted",
                  )}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
