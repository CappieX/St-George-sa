"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Globe, Menu, Search, X } from "lucide-react";
import { ClubCrest, Container, buttonClass } from "@/components/ui";
import { defaultLocale, localeMeta, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { localePath, routePaths } from "@/lib/routes";
import { panelNav, primaryNav } from "./nav-items";
import { RotatingSlogan } from "./rotating-slogan";
import { CartCountLink } from "./storefront";

/** True when `href` is the current route (or an ancestor of it). */
function isActivePath(pathname: string, href: string, isHome: boolean): boolean {
  if (isHome) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Swaps the locale segment of the current path for the alternate locale. */
function alternateLocaleHref(pathname: string, locale: Locale): string {
  const other: Locale = locale === "am" ? "en" : "am";
  const rest = pathname.startsWith(`/${locale}`)
    ? pathname.slice(`/${locale}`.length)
    : pathname;
  return localePath(other, rest);
}

type ClubNavigationProps = {
  locale?: Locale;
  className?: string;
};

/**
 * Primary club navigation.
 *
 * A charcoal bar carries the crest, the roster of club sections and the
 * heritage→gold accent hairline that recurs throughout the system. The full
 * section list appears from `xl` upward; below that the same list opens as a
 * disclosure panel so every destination stays reachable.
 */
export function ClubNavigation({
  locale = defaultLocale,
  className,
}: ClubNavigationProps) {
  const dict = getDictionary(locale);
  const pathname = usePathname() ?? `/${locale}`;
  const homeHref = localePath(locale, routePaths.home);
  const [isCompact, setIsCompact] = useState(pathname !== homeHref);
  const [isHeroActive, setIsHeroActive] = useState(pathname === homeHref);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  const [lastPath, setLastPath] = useState(pathname);

  // Close the disclosure whenever the route changes (e.g. a link inside it, or
  // the search/locale controls) so the panel never lingers over new content.
  // Adjusting during render is React's recommended alternative to an effect.
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setIsHeroActive(pathname === homeHref);
    if (open) setOpen(false);
  }

  useEffect(() => {
    const hero = document.getElementById("home-hero");
    if (!hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setIsHeroActive(entry.isIntersecting);
      },
      { rootMargin: "0px" },
    );
    observer.observe(hero);

    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    const updateCompactState = () => {
      const compact = pathname !== homeHref || window.scrollY > 72;
      setIsCompact((current) => (current === compact ? current : compact));
    };

    updateCompactState();
    window.addEventListener("scroll", updateCompactState, { passive: true });

    return () => window.removeEventListener("scroll", updateCompactState);
  }, [homeHref, pathname]);

  // While open: Escape closes it, the page behind cannot scroll, and focus
  // returns to the toggle button once it is dismissed.
  useEffect(() => {
    if (!open) {
      if (wasOpen.current) toggleRef.current?.focus();
      wasOpen.current = false;
      return;
    }

    wasOpen.current = true;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const otherLocale: Locale = locale === "am" ? "en" : "am";
  const alternateHref = alternateLocaleHref(pathname, locale);
  const membershipHref = localePath(locale, routePaths.membership);

  useEffect(() => {
    document.documentElement.lang = localeMeta[locale].htmlLang;
    document.documentElement.dir = localeMeta[locale].dir;
  }, [locale]);

  return (
    <header
      className={cn(
        "sg-site-header",
        isCompact && "is-compact",
        isHeroActive && "is-hero-active",
        className,
      )}
    >
      <div className="sg-site-header__surface">
        <Container
          size="wide"
          className="sg-site-header__inner"
        >
          <Link
            href={homeHref}
            className="sg-header-brand"
            aria-label={dict.brand.fullName}
          >
            <ClubCrest
              className="sg-header-brand__crest"
              title={dict.brand.fullName}
              priority
            />
            <span className="sg-header-brand__wordmark">
              <span className="sg-header-brand__name" lang="en">
                SAINT GEORGE FC
              </span>
              <RotatingSlogan />
            </span>
          </Link>

          <nav
            aria-label={dict.nav.menu}
            className="sg-header-nav hidden items-center gap-0.5 min-[100rem]:flex"
          >
            {primaryNav.map((item) => {
              const href = localePath(locale, routePaths[item.route]);
              const active = isActivePath(
                pathname,
                href,
                item.route === "home",
              );
              return (
                <Link
                  key={item.route}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative rounded-pill px-3 py-2 text-body-sm font-medium transition-colors duration-300 ease-sg-out",
                    active
                      ? "text-club-400"
                      : "text-ivory-100/75 hover:text-ivory-50",
                    active &&
                      "after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:rounded-pill after:bg-club-400",
                  )}
                >
                  {dict.nav[item.labelKey]}
                </Link>
              );
            })}
          </nav>

          <div className="sg-header-controls ml-auto flex items-center gap-2">
            <CartCountLink locale={locale} />
            <Link
              href={localePath(locale, routePaths.search)}
              aria-label={dict.search.open}
              className="sg-header-search inline-flex h-10 w-10 items-center justify-center rounded-pill border border-charcoal-700 text-ivory-100/85 transition-colors duration-300 ease-sg-out hover:border-club-400 hover:text-club-400"
            >
              <Search aria-hidden className="h-4 w-4" />
            </Link>

            <Link
              href={alternateHref}
              hrefLang={localeMeta[otherLocale].htmlLang}
              className="inline-flex h-10 items-center gap-2 rounded-pill border border-charcoal-700 px-3 text-caption font-semibold text-ivory-100/85 transition-colors duration-300 ease-sg-out hover:border-club-400 hover:text-club-400"
            >
              <Globe aria-hidden className="h-4 w-4" />
              <span className="hidden sm:inline">
                {localeMeta[otherLocale].endonym}
              </span>
            </Link>

            <Link
              href={membershipHref}
              className={cn(
                "sg-header-membership",
                buttonClass("secondary", "sm", "hidden lg:inline-flex min-[100rem]:hidden"),
              )}
            >
              {dict.nav.membership}
            </Link>

            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="club-navigation-panel"
              aria-label={open ? dict.nav.closeMenu : dict.nav.openMenu}
              className="sg-header-menu-toggle inline-flex h-10 w-10 items-center justify-center rounded-pill border border-charcoal-700 text-ivory-100 transition-colors duration-300 ease-sg-out hover:border-club-400 hover:text-club-400 min-[100rem]:hidden"
            >
              {open ? (
                <X aria-hidden className="h-5 w-5" />
              ) : (
                <Menu aria-hidden className="h-5 w-5" />
              )}
            </button>
          </div>
        </Container>
      </div>

      <div
        id="club-navigation-panel"
        hidden={!open}
        className="border-b border-charcoal-700/70 bg-charcoal-900 text-ivory-100 min-[100rem]:hidden"
      >
        <Container size="wide" className="py-4">
          <ul className="grid gap-1 sm:grid-cols-2">
            {panelNav.map((item) => {
              const href = localePath(locale, routePaths[item.route]);
              const active = isActivePath(
                pathname,
                href,
                item.route === "home",
              );
              const Icon = item.icon;
              return (
                <li key={item.route}>
                  <Link
                    href={href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-3 text-body-sm font-medium transition-colors duration-300 ease-sg-out",
                      active
                        ? "bg-charcoal-800 text-club-400"
                        : "text-ivory-100/80 hover:bg-charcoal-800 hover:text-ivory-50",
                    )}
                  >
                    <Icon aria-hidden className="h-4 w-4 shrink-0" />
                    {dict.nav[item.labelKey]}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link
            href={membershipHref}
            onClick={() => setOpen(false)}
            className={buttonClass("secondary", "md", "mt-4 w-full")}
          >
            {dict.nav.membership}
          </Link>
        </Container>
      </div>
    </header>
  );
}
