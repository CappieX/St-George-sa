import { z } from "zod";
import { playerSchema, type Player } from "@/types/content";
import rawPlayers from "./generated/players.json";

/**
 * Validated player profiles migrated from the archived capture, ordered by
 * Odoo record id. Biographies flagged `biographyIsPlaceholder` are the source's
 * generic placeholder text, not authored profiles.
 */
export const players: readonly Player[] = z.array(playerSchema).parse(rawPlayers);

const playersBySlug = new Map(players.map((player) => [player.slug, player]));
const playersById = new Map(players.map((player) => [player.id, player]));

export function getPlayerBySlug(slug: string): Player | undefined {
  return playersBySlug.get(slug);
}

export function getPlayerById(id: string): Player | undefined {
  return playersById.get(id);
}

export function getPlayersByTeam(teamSlug: string): Player[] {
  return players.filter((player) => player.teamSlug === teamSlug);
}
