import Image from "next/image";
import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { ClubCrest, Container } from "@/components/ui";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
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

const identityDescription =
  "The official digital home of Saint George Football Club, Ethiopia. Celebrating our history, our players, our supporters, and generations of passion for the beautiful game.";
const connectDescription =
  "Be part of the journey. Stay connected with Saint George FC and follow every moment of our football story.";

/**
 * ClubFooter — the closing band.
 *
 * The crest, stadium atmosphere and route map stay grounded in the existing
 * site; contact links lead to the verified contact route, with no invented
 * contact details or social accounts.
 */
export function ClubFooter({
  locale = defaultLocale,
  className,
}: ClubFooterProps) {
  const dict = getDictionary(locale);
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
        "sg-club-footer relative isolate overflow-hidden bg-charcoal-900 text-ivory-100",
        className,
      )}
    >
      <Image
        src="/brand/footer-stadium.jpg"
        alt=""
        fill
        sizes="100vw"
        className="sg-club-footer__image object-cover object-[72%_center]"
      />
      <div aria-hidden className="sg-club-footer__overlay" />
      <span aria-hidden className="club-rule block h-1 w-full" />

      <Container
        size="wide"
        className="relative z-10 flex flex-col gap-12 py-12 sm:py-16 lg:gap-16 lg:py-20"
      >
        <div className="sg-club-footer__grid">
          <div className="sg-club-footer__identity">
            <Link
              href={localePath(locale, routePaths.home)}
              className="sg-club-footer__identity-link rounded-md"
              aria-label={dict.brand.fullName}
            >
              <ClubCrest
                className="sg-club-footer__crest"
                title={dict.brand.fullName}
              />
              <span className="sg-club-footer__wordmark">
                <span lang="en" className="sg-club-footer__name">
                  SAINT GEORGE FC
                </span>
                <span lang="en" className="sg-club-footer__established">
                  EST. 1935 · ETHIOPIA
                </span>
              </span>
            </Link>

            <h2 lang="en" className="sg-club-footer__statement">
              MORE THAN A CLUB. <span>A LEGACY.</span>
            </h2>
            <p lang="en" className="sg-club-footer__description">
              {identityDescription}
            </p>
          </div>

          <div className="sg-club-footer__navigation">
            {columns.map((column) => (
              <nav
                key={column.title}
                aria-label={column.title}
                className="sg-club-footer__nav"
              >
                <h2 lang={locale} className="sg-club-footer__heading">
                  {column.title}
                </h2>
                <ul className="sg-club-footer__links">
                  {column.routes.map((route) => (
                    <li key={route}>
                      <Link
                        href={localePath(locale, routePaths[route])}
                        lang={locale}
                        className="sg-club-footer__link rounded-xs"
                      >
                        {dict.nav[route]}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          <section
            className="sg-club-footer__connect"
            aria-labelledby="sg-club-footer-connect"
          >
            <h2
              id="sg-club-footer-connect"
              lang={locale}
              className="sg-club-footer__heading"
            >
              {dict.footer.connectTitle}
            </h2>
            <p lang="en" className="sg-club-footer__connect-description">
              {connectDescription}
            </p>
            <Link
              href={localePath(locale, routePaths.contact)}
              lang={locale}
              className="sg-club-footer__contact-cta rounded-xs"
            >
              {dict.footer.contactCta}
              <ArrowUpRight aria-hidden className="h-4 w-4" />
            </Link>
          </section>
        </div>

        <div className="sg-club-footer__bottom">
          <div className="sg-club-footer__copyright">
            <p lang="en">© 2026 Saint George Football Club, Ethiopia.</p>
            <p lang={locale} className="sg-club-footer__rights">
              {dict.footer.rights}
            </p>
          </div>

          <div className="sg-club-footer__bottom-mark">
            <p lang="en">THE PRIDE OF ADDIS ABABA</p>
            <a
              href="#top"
              lang={locale}
              className="sg-club-footer__back-to-top rounded-xs"
            >
              <ArrowUp aria-hidden className="h-4 w-4" />
              {dict.footer.backToTop}
            </a>
          </div>
        </div>
      </Container>
    </footer>
  );
}
