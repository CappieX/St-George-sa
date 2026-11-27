import Image from "next/image";
import Link from "next/link";
import { ArrowUp, Mail, Shield, Sparkles } from "lucide-react";
import { ClubCrest, Container } from "@/components/ui";
import { club } from "@/data/club";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { resolveLocalized } from "@/lib/localized";
import { localePath, routePaths, type RouteKey } from "@/lib/routes";

type ClubFooterProps = {
  locale?: Locale;
  className?: string;
};

/** Routes that also carry a navigation label in the interface dictionary. */
type FooterRoute = Extract<RouteKey, keyof Dictionary["nav"]>;

const exploreRoutes: readonly FooterRoute[] = [
  "news",
  "matches",
  "teams",
  "standings",
  "media",
];
const clubRoutes: readonly FooterRoute[] = [
  "club",
  "history",
  "achievements",
  "heritage",
  "management",
  "coaches",
  "membership",
  "contact",
];

/**
 * ClubFooter — the closing band.
 *
 * A charcoal close to the page: the club mark, the section map and the honest
 * state of details the archive could not confirm (contact and social channels
 * are labelled as awaiting confirmation rather than filled with placeholders).
 */
export function ClubFooter({ locale = defaultLocale, className }: ClubFooterProps) {
  const dict = getDictionary(locale);
  const fullName = resolveLocalized(club?.name, locale) ?? dict.brand.fullName;
  const tagline = dict.footer.tagline;

  const columns: readonly {
    title: string;
    routes: readonly FooterRoute[];
  }[] = [
    { title: dict.footer.exploreTitle, routes: exploreRoutes },
    { title: dict.footer.clubTitle, routes: clubRoutes },
  ];

  return (
    <footer
      className={cn(
        "relative isolate overflow-hidden bg-charcoal-900 text-ivory-100",
        className,
      )}
    >
      <Image
        src="/brand/footer-stadium.jpg"
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-[72%_center] opacity-75"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(23,23,26,0.98)_0%,rgba(23,23,26,0.94)_38%,rgba(23,23,26,0.54)_68%,rgba(23,23,26,0.18)_100%),linear-gradient(0deg,rgba(23,23,26,0.96)_0%,transparent_38%,rgba(23,23,26,0.22)_100%)]"
      />
      <span aria-hidden className="club-rule block h-1 w-full" />
      <Container
        size="wide"
        className="relative z-10 flex flex-col gap-12 py-14 pb-24 sm:py-16 lg:gap-16 lg:py-section"
      >
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 sm:gap-x-8 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
          <div className="col-span-2 flex max-w-sm flex-col gap-4 sm:col-span-2 lg:col-span-1">
            <Link
              href={localePath(locale, routePaths.home)}
              className="flex items-center gap-3 rounded-md"
              aria-label={dict.brand.fullName}
            >
              <ClubCrest className="h-11 w-auto" title={dict.brand.fullName} />
              <span className="flex flex-col leading-none">
                <span className="font-display text-title-sm font-bold tracking-[-0.01em] text-ivory-50">
                  {dict.brand.name}
                </span>
                <span className="mt-1 text-micro uppercase tracking-[0.22em] text-club-400">
                  {dict.brand.est}
                </span>
              </span>
            </Link>
            <p className="text-body-sm text-charcoal-100/75">{tagline}</p>
          </div>

          {columns.map((column) => (
            <nav
              key={column.title}
              aria-label={column.title}
              className="flex min-w-0 flex-col gap-4"
            >
              <h2 className="text-micro font-semibold uppercase tracking-[0.18em] text-club-400">
                {column.title}
              </h2>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-3 sm:flex sm:flex-col sm:gap-3">
                {column.routes.map((route) => (
                  <li key={route}>
                    <Link
                      href={localePath(locale, routePaths[route])}
                      className="inline-flex items-center rounded-xs text-body-sm text-charcoal-100/80 transition-colors duration-300 ease-sg-out hover:text-club-400"
                    >
                      {dict.nav[route]}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="col-span-2 flex min-w-0 flex-col gap-4 sm:col-span-2 lg:col-span-1">
            <h2 className="text-micro font-semibold uppercase tracking-[0.18em] text-club-400">
              {dict.footer.connectTitle}
            </h2>
            <p className="flex items-start gap-2 text-body-sm text-charcoal-100/75">
              <Mail aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-club-400" />
              {dict.footer.contactPending}
            </p>
            <p className="flex items-start gap-2 text-body-sm text-charcoal-100/75">
              <Sparkles aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-club-400" />
              {dict.footer.socialPending}
            </p>
            <span className="mt-1 flex items-center gap-2 text-caption text-charcoal-100/60">
              <Shield aria-hidden className="h-4 w-4 text-club-400" />
              {dict.verification["source-captured"]}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-charcoal-700 pt-8 lg:flex-row lg:items-start lg:justify-between">
          <p className="text-caption text-charcoal-300">
            © {fullName}. {dict.footer.rights}
          </p>
          <p className="max-w-xl text-caption text-charcoal-300">
            {dict.footer.sourceNote}
          </p>
          <a
            href="#top"
            className="inline-flex shrink-0 items-center gap-2 text-caption font-semibold text-charcoal-100/80 transition-colors duration-300 ease-sg-out hover:text-club-400"
          >
            <ArrowUp aria-hidden className="h-4 w-4" />
            {dict.footer.backToTop}
          </a>
        </div>
      </Container>
    </footer>
  );
}
