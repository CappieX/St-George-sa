import { z } from "zod";
import { achievementSchema, type Achievement } from "@/types/content";
import rawAchievements from "./generated/achievements.json";

/**
 * Trophy/achievement records. The archive contained no honour data, so this
 * collection is empty — see `unresolved` in the migration manifest.
 */
export const achievements: readonly Achievement[] =
  z.array(achievementSchema).parse(rawAchievements);
