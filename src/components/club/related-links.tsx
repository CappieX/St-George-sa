import Link from "next/link";
import { Container, buttonClass } from "@/components/ui";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { localePath, routePaths, type RouteKey } from "@/lib/routes";

/** Route keys that also carry a navigation label in the interface dictionary. */
type RelatedRoute = Extract<RouteKey, keyof Dictionary["nav"]>;

type RelatedLinksProps = {
  locale?: Locale;
  /** Destinations to spotlight; each links to its canonical, locale-prefixed page. */
  routes: readonly RelatedRoute[];
  className?: string;
};

/**
 * RelatedLinks — the closing band that ties sibling destinations together.
 *
 * Phase 5 added several top-level routes alongside their established
 * equivalents (history/achievements beside heritage, management beside club,
 * coaches beside teams). This band cross-links them so a reader who lands on one
 * is never stranded, using the same outline button recipe as the rest of the
 * system. It renders nothing when no destinations are supplied.
 */
export function RelatedLinks({
  locale = defaultLocale,
  routes,
  className,
}: RelatedLinksProps) {
  if (routes.length === 0) return null;
  const dict = getDictionary(locale);

  return (
    <section className={cn("bg-surface py-section", className)}>
      <Container size="wide" className="flex flex-col gap-6">
        <h2 className="text-micro font-semibold uppercase tracking-[0.18em] text-heritage-600">
          {dict.actions.explore}
        </h2>
        <div className="flex flex-wrap gap-3">
          {routes.map((route) => (
            <Link
              key={route}
              href={localePath(locale, routePaths[route])}
              className={buttonClass("outline", "md")}
            >
              {dict.nav[route]}
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
