import { matches as archivedMatches } from "@/data/matches";
import { standings as archivedStandings } from "@/data/standings";
import type { Match, StandingsTable } from "@/types/content";

/**
 * Integration-ready football data service.
 *
 * The rebuild currently serves a *point-in-time archived capture* of the club's
 * football data. This module is the single seam between the interface and that
 * data, so a future live provider (an official API, a matchday feed) can be
 * substituted without touching any component.
 *
 * It also makes the provenance of every record explicit. Four states are
 * distinguished so the interface never implies more freshness than the source
 * actually has:
 *
 *  - `static-historical` — immutable records captured from the archive.
 *  - `scheduled`         — a fixture the archive recorded as upcoming.
 *  - `completed`         — a result the archive recorded as finished.
 *  - `live-unavailable`  — live data that the source cannot provide.
 */

/* -------------------------------------------------------------------------- */
/* Provenance model                                                            */
/* -------------------------------------------------------------------------- */

/** Where a value came from: the archived capture, or a (future) live feed. */
export type FootballDataSourceKind = "archive" | "live";

/** The freshness class of a football record. */
export type FootballDataFreshness =
  | "static-historical"
  | "scheduled"
  | "completed"
  | "live-unavailable";

/** Full provenance descriptor for a single record. */
export type FootballDataDescriptor = {
  freshness: FootballDataFreshness;
  /** True when the value is a snapshot, never a live feed. */
  snapshot: boolean;
  source: FootballDataSourceKind;
};

/**
 * Classifies one fixture/event record.
 *
 * A record the source marked `live` is reported as `live-unavailable` rather
 * than `live`: the archived capture has no live feed, so the interface must say
 * the data is unavailable instead of presenting a stale value as current.
 */
export function classifyMatch(match: Match): FootballDataDescriptor {
  const freshness: FootballDataFreshness =
    match.status === "live"
      ? "live-unavailable"
      : match.status === "scheduled"
        ? "scheduled"
        : match.status === "completed"
          ? "completed"
          : "static-historical";

  return { freshness, snapshot: match.snapshot, source: "archive" };
}

/** Provenance of the league table, which is always an archived snapshot. */
export const standingsDescriptor: FootballDataDescriptor = {
  freshness: "static-historical",
  snapshot: archivedStandings?.snapshot ?? true,
  source: "archive",
};

/* -------------------------------------------------------------------------- */
/* Provider contract                                                           */
/* -------------------------------------------------------------------------- */

/**
 * The contract a football data source must satisfy.
 *
 * `ArchiveFootballDataProvider` implements it over the migrated capture today;
 * a live adapter can implement the same surface later. `supportsLive` lets the
 * interface decide whether to offer live affordances at all.
 */
export interface FootballDataProvider {
  readonly id: string;
  readonly source: FootballDataSourceKind;
  /** Whether this provider can serve genuinely live data. */
  readonly supportsLive: boolean;
  listMatches(): readonly Match[];
  listFixtures(): readonly Match[];
  listResults(): readonly Match[];
  listLive(): readonly Match[];
  getMatch(id: string): Match | undefined;
  getStandings(): StandingsTable | null;
  describe(match: Match): FootballDataDescriptor;
}

/**
 * The archive is ordered by record id, which tracks the season week, so
 * sorting descending yields the most recent records first.
 */
function byIdDescending(a: Match, b: Match): number {
  return Number(b.id) - Number(a.id);
}

/**
 * The active provider: a read-only view over the validated archive modules.
 *
 * It holds no mutable state and serves every selector synchronously, so pages
 * can call it directly during render/prerender. `supportsLive` is `false` and
 * `listLive()` always returns an empty list — the interface must therefore show
 * an explicit "live unavailable" state rather than inventing a feed.
 */
class ArchiveFootballDataProvider implements FootballDataProvider {
  readonly id = "archive";
  readonly source = "archive" as const;
  readonly supportsLive = false;

  #matches = [...archivedMatches].sort(byIdDescending);

  listMatches(): readonly Match[] {
    return this.#matches;
  }

  listFixtures(): readonly Match[] {
    return this.#matches.filter((match) => match.status === "scheduled");
  }

  listResults(): readonly Match[] {
    return this.#matches.filter((match) => match.status === "completed");
  }

  listLive(): readonly Match[] {
    return [];
  }

  getMatch(id: string): Match | undefined {
    return this.#matches.find((match) => match.id === id);
  }

  getStandings(): StandingsTable | null {
    return archivedStandings;
  }

  describe(match: Match): FootballDataDescriptor {
    return classifyMatch(match);
  }
}

/**
 * The football data service used across the application.
 *
 * Components should depend only on this object (typed as the provider
 * interface) so the backing source can be swapped without edits.
 */
export const footballData: FootballDataProvider = new ArchiveFootballDataProvider();

/** True when the active service can serve live data. Always false today. */
export const liveDataAvailable = footballData.supportsLive;

/**
 * The competition name without its per-week suffix.
 *
 * The archive records competitions as e.g. "CBE Ethiopian Premier League 2019 ·
 * Match week 7", so the raw string differs per match. Stripping the "· …" tail
 * yields the stable competition a supporter would actually filter by.
 */
export function baseCompetition(competition: string | null): string | null {
  if (!competition) return null;
  const [base] = competition.split("·");
  const trimmed = base?.trim() ?? "";
  return trimmed.length > 0 ? trimmed : null;
}

/** All distinct base competitions recorded in the archive, first-seen order. */
export function listCompetitions(): string[] {
  const seen = new Set<string>();
  const competitions: string[] = [];
  for (const match of footballData.listMatches()) {
    const base = baseCompetition(match.competition);
    if (base && !seen.has(base)) {
      seen.add(base);
      competitions.push(base);
    }
  }
  return competitions;
}
