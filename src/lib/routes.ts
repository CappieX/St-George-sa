import type { Locale } from "@/i18n/config";

/**
 * Builds a locale-prefixed internal path, e.g. `localePath("am", "/news")`
 * → `/am/news`. Route segments are declared here so components never
 * hand-assemble URLs.
 */
export function localePath(locale: Locale, path = ""): string {
  if (!path || path === "/") return `/${locale}`;
  return `/${locale}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Canonical internal route map for the club site. */
export const routePaths = {
  home: "",
  news: "/news",
  matches: "/matches",
  teams: "/teams",
  players: "/players",
  club: "/club",
  heritage: "/heritage",
  history: "/history",
  achievements: "/achievements",
  management: "/management",
  coaches: "/coaches",
  media: "/media",
  membership: "/membership",
  contact: "/contact",
  standings: "/standings",
  search: "/search",
  store: "/store",
  cart: "/store/cart",
  checkout: "/store/checkout",
  tickets: "/tickets",
  account: "/account",
} as const;

export type RouteKey = keyof typeof routePaths;
