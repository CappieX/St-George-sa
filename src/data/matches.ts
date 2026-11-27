import { z } from "zod";
import { matchSchema, type Match } from "@/types/content";
import rawMatches from "./generated/matches.json";

/**
 * Validated matches / events migrated from the archived capture, ordered by
 * id. Every record is a point-in-time snapshot (`snapshot: true`), not live
 * fixture data.
 */
export const matches: readonly Match[] = z.array(matchSchema).parse(rawMatches);

const matchesById = new Map(matches.map((match) => [match.id, match]));

export function getMatchById(id: string): Match | undefined {
  return matchesById.get(id);
}
