"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass } from "lucide-react";
import { Badge, ClubCrest, Container, buttonClass } from "@/components/ui";
import { defaultLocale, toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { localePath, routePaths } from "@/lib/routes";

/**
 * Route-level "not found" state.
 *
 * `not-found` boundaries cannot read route params, so the locale is derived
 * from the current pathname. It renders inside the locale layout, so the club
 * navigation and footer stay reachable while the visitor recovers.
 */
export default function NotFound() {
  const pathname = usePathname() ?? `/${defaultLocale}`;
  const locale = toLocale(pathname.split("/")[1]);
  const dict = getDictionary(locale);

  return (
    <div className="flex flex-1 items-center justify-center bg-background py-section">
      <Container
        size="narrow"
        className="flex flex-col items-center gap-6 text-center"
      >
        <span className="flex h-16 w-16 items-center justify-center rounded-pill bg-heritage-50 text-heritage-500">
          <Compass aria-hidden className="h-7 w-7" />
        </span>
        <ClubCrest className="h-8 w-auto opacity-60" decorative />
        <Badge tone="heritage">404</Badge>
        <h1 className="font-display text-display-sm font-bold tracking-[-0.01em] text-foreground">
          {dict.notFound.title}
        </h1>
        <p className="max-w-md text-body-lg text-muted">
          {dict.notFound.description}
        </p>
        <Link
          href={localePath(locale, routePaths.home)}
          className={buttonClass("primary", "md")}
        >
          {dict.notFound.home}
        </Link>
      </Container>
    </div>
  );
}
