import {
  Briefcase,
  CalendarDays,
  History,
  House,
  Images,
  Landmark,
  Newspaper,
  Radio,
  Search,
  Shield,
  Table2,
  Ticket,
  Trophy,
  UserCog,
  Users,
  UserRound,
  ShoppingBag,
  type LucideIcon,
} from "lucide-react";
import type { Dictionary } from "@/i18n/messages";
import type { RouteKey } from "@/lib/routes";

/**
 * A single navigation entry. The label is resolved from the interface
 * dictionary at render time, so this configuration stays locale-neutral.
 */
export type NavItem = {
  route: RouteKey;
  /** Key into `Dictionary["nav"]` that names this destination. */
  labelKey: keyof Dictionary["nav"];
  icon: LucideIcon;
};

/** Destinations shown in the primary club navigation. */
export const primaryNav: readonly NavItem[] = [
  { route: "home", labelKey: "home", icon: House },
  { route: "news", labelKey: "news", icon: Newspaper },
  { route: "matches", labelKey: "matches", icon: CalendarDays },
  { route: "teams", labelKey: "teams", icon: Shield },
  { route: "club", labelKey: "club", icon: Users },
  { route: "heritage", labelKey: "heritage", icon: Landmark },
  { route: "media", labelKey: "media", icon: Images },
  { route: "membership", labelKey: "membership", icon: Ticket },
  { route: "store", labelKey: "store", icon: ShoppingBag },
  { route: "tickets", labelKey: "tickets", icon: Ticket },
  { route: "contact", labelKey: "contact", icon: Radio },
];

/**
 * The full destination map surfaced in the mobile disclosure panel.
 *
 * The desktop bar stays focused on the busiest sections; the panel is the
 * complete index of club destinations (the Phase 5 heritage, people and search
 * routes included), so nothing is unreachable on a small screen.
 */
export const panelNav: readonly NavItem[] = [
  ...primaryNav,
  { route: "standings", labelKey: "standings", icon: Table2 },
  { route: "history", labelKey: "history", icon: History },
  { route: "achievements", labelKey: "achievements", icon: Trophy },
  { route: "management", labelKey: "management", icon: Briefcase },
  { route: "coaches", labelKey: "coaches", icon: UserCog },
  { route: "search", labelKey: "search", icon: Search },
  { route: "account", labelKey: "account", icon: UserRound },
];

/** The five-thumb reachability set for the mobile fan navigation. */
export const fanNav: readonly NavItem[] = [
  { route: "home", labelKey: "fanHome", icon: House },
  { route: "matches", labelKey: "fanMatches", icon: CalendarDays },
  { route: "news", labelKey: "fanNews", icon: Newspaper },
  { route: "media", labelKey: "fanMedia", icon: Images },
  { route: "club", labelKey: "fanClub", icon: Shield },
];
