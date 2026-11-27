import { Clock, MapPin } from "lucide-react";
import { Badge, MediaImage, VerificationBadge } from "@/components/ui";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { resolveLocalized } from "@/lib/localized";
import type { Match } from "@/types/content";

type MatchResultCardProps = {
  match: Match;
  locale?: Locale;
  variant?: "feature" | "compact";
  className?: string;
};

/** Detects which side of the fixture is Saint George. */
function clubSide(match: Match): "home" | "away" | null {
  const isClub = (name: string | null) => Boolean(name && /st\.?\s*george/i.test(name));
  if (isClub(match.homeTeam)) return "home";
  if (isClub(match.awayTeam)) return "away";
  return null;
}

function scoreLabel(match: Match): string | null {
  if (match.homeScore === null || match.awayScore === null) return null;
  return `${match.homeScore} – ${match.awayScore}`;
}

/**
 * MatchResultCard — one fixture, in two densities.
 *
 * `feature` is the poster treatment used on the matchday stage (cover image,
 * competition badge, both calendars and the venue). `compact` is the row used
 * inside result lists. Both are point-in-time snapshots and say so.
 */
export function MatchResultCard({
  match,
  locale = defaultLocale,
  variant = "feature",
  className,
}: MatchResultCardProps) {
  const dict = getDictionary(locale);
  const side = clubSide(match);
  const score = scoreLabel(match);
  const title = resolveLocalized(match.title, locale);
  const venue = resolveLocalized(match.venue, locale);
  const coverAlt =
    resolveLocalized(match.coverImage?.alt, locale) ??
    title ??
    dict.common.unknown;
  const kickoff = match.kickoffLocal ?? match.kickoffAt;
  const datePrimary = match.dateEthiopian ?? match.dateGregorian;
  const dateSecondary =
    match.dateEthiopian && match.dateGregorian ? match.dateGregorian : null;

  const teamName = (name: string | null, teamSide: "home" | "away") => (
    <span
      className={cn(
        "text-body font-semibold",
        side === teamSide ? "text-club-400" : "text-foreground",
      )}
    >
      {name ?? dict.common.unknown}
    </span>
  );

  if (variant === "compact") {
    return (
      <article
        aria-label={title ?? undefined}
        className={cn(
          "flex items-center gap-4 rounded-lg border border-border bg-surface px-4 py-3 transition-colors duration-300 ease-sg-out hover:border-heritage-500/60",
          className,
        )}
      >
        <time className="flex w-20 shrink-0 flex-col text-caption leading-tight text-muted">
          <span className="font-medium text-foreground">{datePrimary}</span>
          {dateSecondary ? <span className="opacity-70">{dateSecondary}</span> : null}
        </time>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-body-sm">
            {teamName(match.homeTeam, "home")}
            <span className="mx-2 font-display text-caption uppercase text-muted">
              vs
            </span>
            {teamName(match.awayTeam, "away")}
          </span>
          {match.competition ? (
            <span className="truncate text-caption text-muted">
              {match.competition}
            </span>
          ) : null}
        </div>
        <span className="shrink-0 font-display text-title-sm font-bold tabular-nums text-foreground">
          {score ?? dict.matchday.toBeConfirmed}
        </span>
      </article>
    );
  }

  return (
    <article
      aria-label={title ?? undefined}
      className={cn(
        "overflow-hidden rounded-xl border border-border bg-surface shadow-glow-gold",
        className,
      )}
    >
      <div className="relative">
        <MediaImage asset={match.coverImage} alt={coverAlt} aspect="wide" />
        <div className="absolute inset-x-4 top-4 flex flex-wrap items-center gap-2">
          {match.competition ? (
            <Badge tone="heritage">{match.competition}</Badge>
          ) : null}
          <Badge tone="outline">{dict.common.snapshot}</Badge>
        </div>
      </div>

      <div className="flex flex-col gap-5 p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            {teamName(match.homeTeam, "home")}
            <span className="text-micro uppercase tracking-[0.16em] text-muted">
              {dict.matchday.home}
            </span>
          </div>
          <span className="shrink-0 font-display text-display-sm font-extrabold tabular-nums tracking-[-0.02em] text-foreground">
            {score ?? dict.matchday.toBeConfirmed}
          </span>
          <div className="flex min-w-0 flex-1 flex-col items-end gap-1 text-right">
            {teamName(match.awayTeam, "away")}
            <span className="text-micro uppercase tracking-[0.16em] text-muted">
              {dict.matchday.away}
            </span>
          </div>
        </div>

        <dl className="flex flex-col gap-2 border-t border-border pt-5 text-body-sm text-muted">
          {datePrimary ? (
            <div className="flex items-center gap-2">
              <Clock aria-hidden className="h-4 w-4 shrink-0 text-heritage-400" />
              <dt className="sr-only">{dict.matchday.kickoff}</dt>
              <dd>
                {datePrimary}
                {dateSecondary ? (
                  <span className="text-muted"> · {dateSecondary}</span>
                ) : null}
              </dd>
            </div>
          ) : null}
          {venue ? (
            <div className="flex items-center gap-2">
              <MapPin aria-hidden className="h-4 w-4 shrink-0 text-heritage-400" />
              <dt className="sr-only">{dict.matchday.stadium}</dt>
              <dd>{venue}</dd>
            </div>
          ) : null}
          {kickoff ? (
            <div className="flex items-center gap-2">
              <Clock aria-hidden className="h-4 w-4 shrink-0 text-heritage-400" />
              <dt className="sr-only">{dict.matchday.kickoff}</dt>
              <dd>{kickoff}</dd>
            </div>
          ) : null}
        </dl>

        <div className="flex items-center justify-between gap-3">
          {match.typeLabel ? (
            <Badge tone="neutral">{match.typeLabel}</Badge>
          ) : (
            <span />
          )}
          <VerificationBadge status={match.verification} locale={locale} />
        </div>
      </div>
    </article>
  );
}
