import { z } from "zod";
import { historyMilestoneSchema, type HistoryMilestone } from "@/types/content";
import rawHistory from "./generated/history.json";

/**
 * Dated club milestones. The archive contained no milestone chronology, so this
 * collection is empty — see `unresolved` in the migration manifest.
 */
export const historyMilestones: readonly HistoryMilestone[] =
  z.array(historyMilestoneSchema).parse(rawHistory);
