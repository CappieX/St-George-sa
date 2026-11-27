import { z } from "zod";
import { managementMemberSchema, type ManagementMember } from "@/types/content";
import rawManagement from "./generated/management.json";

/**
 * Club leadership / board records. The archive contained no organisational
 * leadership data, so this collection is empty — see `unresolved` in the
 * migration manifest.
 */
export const management: readonly ManagementMember[] =
  z.array(managementMemberSchema).parse(rawManagement);
