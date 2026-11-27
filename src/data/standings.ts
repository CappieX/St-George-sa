import { z } from "zod";
import {
  standingsTableSchema,
  type StandingsRow,
  type StandingsTable,
} from "@/types/content";
import rawStandings from "./generated/standings.json";

/**
 * Validated league tables migrated from the archived capture. The table is a
 * point-in-time snapshot (`snapshot: true`); it is not a live feed.
 */
export const standingsTables: readonly StandingsTable[] =
  z.array(standingsTableSchema).parse(rawStandings);

/** The single table present in the archive, or `null` when none was captured. */
export const standings: StandingsTable | null = standingsTables[0] ?? null;

export const standingsRows: readonly StandingsRow[] = standings?.rows ?? [];

/** The club's own row within the captured table, when present. */
export const ownStandingsRow: StandingsRow | null =
  standingsRows.find((row) => row.isOwnClub) ?? null;

export function getStandingsRowByClubSlug(slug: string): StandingsRow | undefined {
  return standingsRows.find((row) => row.clubSlug === slug);
}
