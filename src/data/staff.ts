import { z } from "zod";
import { staffMemberSchema, type StaffMember } from "@/types/content";
import rawStaff from "./generated/staff.json";

/**
 * Validated coaching and support staff profiles migrated from the archived
 * capture, ordered by Odoo record id. Every biography in the archive was the
 * generic placeholder text.
 */
export const staff: readonly StaffMember[] = z.array(staffMemberSchema).parse(rawStaff);

/** Coaching staff only (excludes support/unknown categories). */
export const coachingStaff: readonly StaffMember[] = staff.filter(
  (member) => member.category === "coaching",
);

const staffBySlug = new Map(staff.map((member) => [member.slug, member]));
const staffById = new Map(staff.map((member) => [member.id, member]));

export function getStaffBySlug(slug: string): StaffMember | undefined {
  return staffBySlug.get(slug);
}

export function getStaffById(id: string): StaffMember | undefined {
  return staffById.get(id);
}

export function getStaffByTeam(teamSlug: string): StaffMember[] {
  return staff.filter((member) => member.teamSlug === teamSlug);
}
