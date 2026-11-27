import { z } from "zod";
import { clubProfileSchema, type ClubFact, type ClubProfile } from "@/types/content";
import rawClub from "./generated/club.json";

/**
 * Validated club profile migrated from the archived capture.
 *
 * `null` when the archive contained no club page. Text fields keep their
 * original language; missing translations remain `null` (never invented).
 */
const parsed = z.array(clubProfileSchema).parse(rawClub);

export const club: ClubProfile | null = parsed[0] ?? null;

export const clubFacts: readonly ClubFact[] = club?.facts ?? [];
