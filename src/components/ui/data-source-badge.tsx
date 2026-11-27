import { Badge, type BadgeTone } from "./badge";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import type { FootballDataFreshness } from "@/lib/football-data";

/**
 * Presentation for the four football-data freshness states.
 *
 * Kept in one place so every surface — the match centre, match detail and the
 * matchday stage — labels the provenance of a record identically. This
 * component renders no hooks, so it is safe in both server and client trees.
 */
const tones: Record<FootballDataFreshness, BadgeTone> = {
  "static-historical": "outline",
  scheduled: "yellow",
  completed: "neutral",
  "live-unavailable": "ink",
};

/** Localized short label for a freshness state. */
export function dataSourceLabel(
  freshness: FootballDataFreshness,
  locale: Locale = defaultLocale,
): string {
  const dict = getDictionary(locale);
  switch (freshness) {
    case "scheduled":
      return dict.status.scheduled;
    case "completed":
      return dict.status.completed;
    case "live-unavailable":
      return dict.status.liveUnavailable;
    case "static-historical":
    default:
      return dict.status.archived;
  }
}

/** Localized explanatory note for a freshness state. */
export function dataSourceNote(
  freshness: FootballDataFreshness,
  locale: Locale = defaultLocale,
): string {
  const dict = getDictionary(locale);
  switch (freshness) {
    case "scheduled":
      return dict.status.scheduledNote;
    case "completed":
      return dict.status.completedNote;
    case "live-unavailable":
      return dict.status.liveNote;
    case "static-historical":
    default:
      return dict.status.archivedNote;
  }
}

type DataSourceBadgeProps = {
  freshness: FootballDataFreshness;
  locale?: Locale;
  className?: string;
};

/**
 * DataSourceBadge — states where a value comes from.
 *
 * Renders one of: archived (static historical), scheduled fixture, completed
 * result, or live unavailable. The explanatory note is exposed as the badge's
 * `title` so the distinction is available on hover/focus without adding visual
 * noise.
 */
export function DataSourceBadge({
  freshness,
  locale = defaultLocale,
  className,
}: DataSourceBadgeProps) {
  return (
    <Badge
      tone={tones[freshness]}
      title={dataSourceNote(freshness, locale)}
      className={cn(className)}
    >
      {dataSourceLabel(freshness, locale)}
    </Badge>
  );
}
