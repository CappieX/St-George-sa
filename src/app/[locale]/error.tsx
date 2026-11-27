"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ShieldAlert } from "lucide-react";
import { Container, ClubCrest, buttonClass } from "@/components/ui";
import { defaultLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { localePath, routePaths } from "@/lib/routes";

/**
 * Route-level error boundary for the homepage.
 *
 * Error boundaries are client components and cannot read route params, so the
 * interface copy falls back to the default (Amharic) dictionary. Offers a
 * retry (the boundary `reset`) and a path back to the homepage.
 */
export default function HomeError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const dict = getDictionary(defaultLocale);

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-1 items-center justify-center bg-background py-section">
      <Container size="narrow" className="flex flex-col items-center gap-6 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-pill bg-heritage-50 text-heritage-500">
          <ShieldAlert aria-hidden className="h-7 w-7" />
        </span>
        <ClubCrest className="h-8 w-auto opacity-60" decorative />
        <h1 className="font-display text-display-sm font-bold tracking-[-0.01em] text-foreground">
          {dict.error.title}
        </h1>
        <p className="max-w-md text-body-lg text-muted">{dict.error.description}</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className={buttonClass("primary", "md")}
          >
            {dict.error.retry}
          </button>
          <Link
            href={localePath(defaultLocale, routePaths.home)}
            className={buttonClass("outline", "md")}
          >
            {dict.error.home}
          </Link>
        </div>
      </Container>
    </div>
  );
}
