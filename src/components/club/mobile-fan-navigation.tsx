"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { localePath, routePaths } from "@/lib/routes";
import { fanNav } from "./nav-items";

type MobileFanNavigationProps = {
  locale?: Locale;
  className?: string;
};

/**
 * MobileFanNavigation — a five-thumb bottom bar for matchday use.
 *
 * Thumb-reachable, safe-area aware, and shown below the `lg` breakpoint. The
 * active destination is marked with the club yellow; labels are always present
 * (never icon-only) so the bar stays legible in bright stadium light.
 */
export function MobileFanNavigation({
  locale = defaultLocale,
  className,
}: MobileFanNavigationProps) {
  const dict = getDictionary(locale);
  const pathname = usePathname() ?? `/${locale}`;

  return (
    <nav
      aria-label={dict.nav.fans}
      className={cn(
        "sg-mobile-fan-navigation fixed inset-x-0 bottom-0 z-40 border-t border-charcoal-700/70 bg-charcoal-900/95 pb-[env(safe-area-inset-bottom)] text-ivory-100 backdrop-blur lg:hidden",
        className,
      )}
    >
      <ul className="mx-auto flex max-w-xl items-stretch justify-between">
        {fanNav.map((item) => {
          const href = localePath(locale, routePaths[item.route]);
          const isHome = item.route === "home";
          const active = isHome
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);
          const Icon = item.icon;
          return (
            <li key={item.route} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-1 px-1 py-2 text-micro font-semibold tracking-[0.04em] transition-colors duration-300 ease-sg-out",
                  active
                    ? "text-club-400"
                    : "text-ivory-100/65 hover:text-ivory-50",
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-pill transition-colors duration-300 ease-sg-out",
                    active && "bg-club-400/15",
                  )}
                >
                  <Icon aria-hidden className="h-5 w-5" />
                </span>
                {dict.nav[item.labelKey]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
