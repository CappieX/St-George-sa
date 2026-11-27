"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CalendarClock } from "lucide-react";
import { Card, Chip, Container, DataSourceBadge } from "@/components/ui";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import type { FootballDataFreshness } from "@/lib/football-data";
import { localePath, routePaths } from "@/lib/routes";
import type { Match } from "@/types/content";
import { MatchResultCard } from "./match-result-card";

/** One row of the match centre: a match plus its pre-computed provenance. */
export type MatchListItem = {
  match: Match;
  freshness: FootballDataFreshness;
  /** Base competition (per-week suffix removed), or null. */
  competition: string | null;
};

type MatchExplorerProps = {
  items: readonly MatchListItem[];
  locale?: Locale;
  className?: string;
};

type Phase = "all" | "results" | "scheduled" | "other";
const ALL = "all";

/** Maps a provenance state onto the coarse phase a supporter filters by. */
function phaseOf(freshness: FootballDataFreshness): Exclude<Phase, "all"> {
  if (freshness === "completed") return "results";
  if (freshness === "scheduled") return "scheduled";
  return "other";
}

/**
 * MatchExplorer — the filterable fixture/result list.
 *
 * Two real axes from the archive are offered: phase (results, scheduled, other)
 * and base competition. Provenance is computed on the server and handed in, so
 * each row carries a `DataSourceBadge` distinguishing a completed result, a
 * scheduled fixture, static historical data, or unavailable live data — the
 * interface never flattens a snapshot into a live-looking feed.
 */
export function MatchExplorer({
  items,
  locale = defaultLocale,
  className,
}: MatchExplorerProps) {
  const dict = getDictionary(locale);
  const [phase, setPhase] = useState<Phase>(ALL);
  const [competition, setCompetition] = useState<string>(ALL);

  const competitions = useMemo(() => {
    const seen = new Set<string>();
    for (const item of items) {
      if (item.competition) seen.add(item.competition);
    }
    return [...seen];
  }, [items]);

  const phaseCounts = useMemo(() => {
    const counts: Record<Exclude<Phase, "all">, number> = {
      results: 0,
      scheduled: 0,
      other: 0,
    };
    for (const item of items) counts[phaseOf(item.freshness)] += 1;
    return counts;
  }, [items]);

  const visible = useMemo(
    () =>
      items.filter(
        (item) =>
          (phase === ALL || phaseOf(item.freshness) === phase) &&
          (competition === ALL || item.competition === competition),
      ),
    [items, phase, competition],
  );

  const phaseOptions: { value: Phase; label: string; count: number }[] = [
    { value: ALL, label: dict.matchday.phaseAll, count: items.length },
    { value: "results", label: dict.matchday.phaseResults, count: phaseCounts.results },
    { value: "scheduled", label: dict.matchday.phaseScheduled, count: phaseCounts.scheduled },
    { value: "other", label: dict.matchday.phaseOther, count: phaseCounts.other },
  ];

  return (
    <section className={cn("bg-surface-muted py-section", className)}>
      <Container size="wide" className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label={dict.matchday.filterPhase}
            className="flex flex-wrap items-center gap-2"
          >
            {phaseOptions.map((option) => (
              <Chip
                key={option.value}
                active={phase === option.value}
                onClick={() => setPhase(option.value)}
              >
                {option.label}
                <span className="ms-1 text-micro opacity-70">{option.count}</span>
              </Chip>
            ))}
          </div>

          {competitions.length > 1 ? (
            <div
              role="group"
              aria-label={dict.matchday.filterCompetition}
              className="flex flex-wrap items-center gap-2"
            >
              <Chip
                active={competition === ALL}
                onClick={() => setCompetition(ALL)}
              >
                {dict.matchday.competitionAll}
              </Chip>
              {competitions.map((value) => (
                <Chip
                  key={value}
                  active={competition === value}
                  onClick={() => setCompetition(value)}
                >
                  {value}
                </Chip>
              ))}
            </div>
          ) : null}
        </div>

        <p className="text-caption uppercase tracking-[0.16em] text-muted">
          {dict.common.resultsCount} · {visible.length}
        </p>

        {visible.length > 0 ? (
          <ul className="grid gap-3 lg:grid-cols-2">
            {visible.map(({ match, freshness }) => (
              <li key={match.id} className="flex items-center gap-3">
                <Link
                  href={localePath(locale, `${routePaths.matches}/${match.id}`)}
                  className="block min-w-0 flex-1 rounded-lg focus-visible:outline-none"
                  aria-label={dict.match.details}
                >
                  <MatchResultCard
                    match={match}
                    locale={locale}
                    variant="compact"
                  />
                </Link>
                <DataSourceBadge
                  freshness={freshness}
                  locale={locale}
                  className="shrink-0"
                />
              </li>
            ))}
          </ul>
        ) : (
          <Card className="items-center gap-3 border-dashed p-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-pill bg-surface-muted text-muted">
              <CalendarClock aria-hidden className="h-5 w-5" />
            </span>
            <p className="text-body-sm text-muted">
              {dict.matchday.filteredEmpty}
            </p>
          </Card>
        )}
      </Container>
    </section>
  );
}
