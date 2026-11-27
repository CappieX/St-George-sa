import { getDictionary, type Dictionary } from "@/i18n/messages";
import { routePaths, type RouteKey } from "@/lib/routes";
import type { LocalizedText } from "@/types/content";

/**
 * Centralized website route registry (spec §13).
 *
 * The navigation capability may only ever link to destinations declared here,
 * and every destination is a route that actually exists in the app. Labels come
 * from the same dictionary the site chrome uses, so links never drift from the
 * real navigation. `/players` is intentionally excluded: only `players/[slug]`
 * pages exist, so there is no list destination to link to.
 */

export type SiteDestination = {
  key: DestinationKey;
  path: string;
  label: LocalizedText;
};

type NavKey = keyof Dictionary["nav"];

/** Keys that exist both as a route and as a navigation label. */
export type DestinationKey = RouteKey & NavKey;

const DESTINATION_KEYS: DestinationKey[] = [
  "home",
  "news",
  "matches",
  "teams",
  "club",
  "heritage",
  "history",
  "achievements",
  "management",
  "coaches",
  "standings",
  "media",
  "membership",
  "contact",
  "search",
];

const amNav = getDictionary("am").nav;
const enNav = getDictionary("en").nav;

export const siteDestinations: SiteDestination[] = DESTINATION_KEYS.map((key) => ({
  key,
  path: routePaths[key],
  label: { am: amNav[key], en: enNav[key] },
}));
