import { z } from "zod";
import { teamSchema, type Team } from "@/types/content";
import rawTeams from "./generated/teams.json";

/**
 * Validated team records migrated from the archived capture. Squads reference
 * player/staff ids so the team model stays independent of the profile pages.
 */
export const teams: readonly Team[] = z.array(teamSchema).parse(rawTeams);

const teamsBySlug = new Map(teams.map((team) => [team.slug, team]));

export function getTeamBySlug(slug: string): Team | undefined {
  return teamsBySlug.get(slug);
}
