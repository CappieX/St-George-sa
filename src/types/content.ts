import { z } from "zod";

/**
 * Shared, locale-neutral domain models for Saint George FC content.
 *
 * These types describe the *shape of the data only*. They deliberately contain
 * no presentation concerns (no colours, spacing, component props or JSX).
 *
 * Every migrated record preserves:
 *  - the original source URL and archived file path,
 *  - the original language of each text field,
 *  - the association to its media,
 *  - an explicit verification status.
 */

/* -------------------------------------------------------------------------- */
/* Language and verification primitives                                        */
/* -------------------------------------------------------------------------- */

export const locales = ["am", "en"] as const;
export const localeSchema = z.enum(locales);
export type Locale = z.infer<typeof localeSchema>;

/**
 * Verification taxonomy defined during the Phase 1 audit
 * (see docs/CONTENT_VERIFICATION.md).
 */
export const verificationStatuses = [
  "extracted",
  "source-captured",
  "unverified",
  "outdated",
  "missing",
] as const;
export const verificationStatusSchema = z.enum(verificationStatuses);
export type VerificationStatus = z.infer<typeof verificationStatusSchema>;

/**
 * A string that may exist in Amharic and/or English. A `null` side means the
 * value was not present in the source and must NOT be invented.
 */
export const localizedTextSchema = z.object({
  am: z.string().nullable(),
  en: z.string().nullable(),
});
export type LocalizedText = z.infer<typeof localizedTextSchema>;

/** Convenience constructor used by data modules (keeps nulls explicit). */
export function localizedText(
  value: Partial<Record<Locale, string | null>> = {},
): LocalizedText {
  return { am: value.am ?? null, en: value.en ?? null };
}

/* -------------------------------------------------------------------------- */
/* Source references and media                                                 */
/* -------------------------------------------------------------------------- */

/** Where a record came from in the archived Odoo capture. */
export const sourceRefSchema = z.object({
  /** Canonical URL from `<link rel="canonical">` / `og:url`. */
  canonicalUrl: z.string(),
  /** Path to the archived HTML file relative to the project root. */
  archivePath: z.string(),
  /** HTML `lang` attribute reported by the capture. */
  documentLanguage: z.string().nullable(),
});
export type SourceRef = z.infer<typeof sourceRefSchema>;

export const mediaKinds = [
  "image",
  "video",
  "document",
  "logo",
  "flag",
  "placeholder",
] as const;
export const mediaKindSchema = z.enum(mediaKinds);
export type MediaKind = z.infer<typeof mediaKindSchema>;

export const mediaAssetSchema = z.object({
  /** Stable identifier derived from the source URL/record reference. */
  id: z.string(),
  kind: mediaKindSchema,
  alt: localizedTextSchema,
  /** Absolute source URL as referenced by the capture. */
  sourceUrl: z.string(),
  /** Local archived file path, or null when the asset was not archived. */
  archivePath: z.string().nullable(),
  /**
   * Odoo model/record reference when the URL encodes one,
   * e.g. `football.club.player/38/image_512`.
   */
  recordRef: z.string().nullable(),
});
export type MediaAsset = z.infer<typeof mediaAssetSchema>;

/* -------------------------------------------------------------------------- */
/* Club profile, history and achievements                                      */
/* -------------------------------------------------------------------------- */

export const clubFactSchema = z.object({
  label: localizedTextSchema,
  value: localizedTextSchema,
});
export type ClubFact = z.infer<typeof clubFactSchema>;

export const clubProfileSchema = z.object({
  id: z.literal("club"),
  name: localizedTextSchema,
  motto: localizedTextSchema,
  about: localizedTextSchema,
  founded: z.string().nullable(),
  homeStadium: z.string().nullable(),
  supporters: z.string().nullable(),
  facts: z.array(clubFactSchema),
  source: sourceRefSchema,
  verification: verificationStatusSchema,
});
export type ClubProfile = z.infer<typeof clubProfileSchema>;

/** A dated historical milestone. None were present in the archive. */
export const historyMilestoneSchema = z.object({
  id: z.string(),
  year: z.string().nullable(),
  title: localizedTextSchema,
  description: localizedTextSchema,
  source: sourceRefSchema.nullable(),
  verification: verificationStatusSchema,
});
export type HistoryMilestone = z.infer<typeof historyMilestoneSchema>;

/** A trophy/achievement record. None were present in the archive. */
export const achievementSchema = z.object({
  id: z.string(),
  title: localizedTextSchema,
  year: z.string().nullable(),
  category: z.string().nullable(),
  evidence: localizedTextSchema,
  source: sourceRefSchema.nullable(),
  verification: verificationStatusSchema,
});
export type Achievement = z.infer<typeof achievementSchema>;

/* -------------------------------------------------------------------------- */
/* People: players, coaches/staff and management                               */
/* -------------------------------------------------------------------------- */

export const playerSchema = z.object({
  /** Odoo record id (from the profile URL / image path), e.g. "38". */
  id: z.string(),
  slug: z.string(),
  name: localizedTextSchema,
  shirtNumber: z.number().int().nullable(),
  position: z.string().nullable(),
  /** Squad the profile links back to, when present. */
  teamSlug: z.string().nullable(),
  teamName: localizedTextSchema,
  nationality: z.string().nullable(),
  flag: mediaAssetSchema.nullable(),
  dateOfBirth: z.string().nullable(),
  age: z.number().int().nullable(),
  preferredFoot: z.string().nullable(),
  biography: localizedTextSchema,
  /** True when the source only shipped the generic placeholder bio. */
  biographyIsPlaceholder: z.boolean(),
  photo: mediaAssetSchema.nullable(),
  source: sourceRefSchema,
  verification: verificationStatusSchema,
});
export type Player = z.infer<typeof playerSchema>;

export const staffCategories = ["coaching", "support", "unknown"] as const;
export const staffCategorySchema = z.enum(staffCategories);
export type StaffCategory = z.infer<typeof staffCategorySchema>;

export const staffMemberSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: localizedTextSchema,
  role: z.string().nullable(),
  category: staffCategorySchema,
  teamSlug: z.string().nullable(),
  teamName: localizedTextSchema,
  nationality: z.string().nullable(),
  flag: mediaAssetSchema.nullable(),
  biography: localizedTextSchema,
  biographyIsPlaceholder: z.boolean(),
  photo: mediaAssetSchema.nullable(),
  source: sourceRefSchema,
  verification: verificationStatusSchema,
});
export type StaffMember = z.infer<typeof staffMemberSchema>;

/**
 * Club leadership / board records. The archive contained no organisational
 * leadership data, so the migrated collection is empty (see `unresolved`).
 */
export const managementMemberSchema = z.object({
  id: z.string(),
  name: localizedTextSchema,
  title: localizedTextSchema,
  department: z.string().nullable(),
  source: sourceRefSchema.nullable(),
  verification: verificationStatusSchema,
});
export type ManagementMember = z.infer<typeof managementMemberSchema>;

/* -------------------------------------------------------------------------- */
/* Teams                                                                       */
/* -------------------------------------------------------------------------- */

export const teamGenders = ["men", "women", "mixed", "unknown"] as const;
export const teamSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: localizedTextSchema,
  gender: z.enum(teamGenders),
  ageGroup: z.string().nullable(),
  squadPlayerIds: z.array(z.string()),
  squadStaffIds: z.array(z.string()),
  /** True when the capture explicitly stated no squad information yet. */
  isEmpty: z.boolean(),
  heading: localizedTextSchema,
  source: sourceRefSchema,
  verification: verificationStatusSchema,
});
export type Team = z.infer<typeof teamSchema>;

/* -------------------------------------------------------------------------- */
/* Matches / events                                                            */
/* -------------------------------------------------------------------------- */

export const eventTypes = [
  "match",
  "fan_gathering",
  "training",
  "charity",
  "meet_and_greet",
  "announcement",
  "other",
] as const;
export const eventTypeSchema = z.enum(eventTypes);
export type EventType = z.infer<typeof eventTypeSchema>;

export const matchStatuses = [
  "scheduled",
  "live",
  "completed",
  "postponed",
  "cancelled",
  "unknown",
] as const;
export const matchStatusSchema = z.enum(matchStatuses);
export type MatchStatus = z.infer<typeof matchStatusSchema>;

export const matchSchema = z.object({
  id: z.string(),
  title: localizedTextSchema,
  /** Badge label shown in listings, e.g. "Match". */
  typeLabel: z.string().nullable(),
  eventType: eventTypeSchema,
  competition: z.string().nullable(),
  matchWeek: z.string().nullable(),
  status: matchStatusSchema,
  homeTeam: z.string().nullable(),
  awayTeam: z.string().nullable(),
  homeScore: z.number().int().nullable(),
  awayScore: z.number().int().nullable(),
  kickoffAt: z.string().nullable(),
  kickoffLocal: z.string().nullable(),
  dateGregorian: z.string().nullable(),
  dateEthiopian: z.string().nullable(),
  venue: localizedTextSchema,
  coverImage: mediaAssetSchema.nullable(),
  /** The archive is a point-in-time snapshot, not live data. */
  snapshot: z.boolean(),
  source: sourceRefSchema,
  verification: verificationStatusSchema,
});
export type Match = z.infer<typeof matchSchema>;

/* -------------------------------------------------------------------------- */
/* Standings                                                                   */
/* -------------------------------------------------------------------------- */

export const standingsRowSchema = z.object({
  position: z.number().int(),
  club: z.string(),
  clubSlug: z.string().nullable(),
  played: z.number().int().nullable(),
  won: z.number().int().nullable(),
  drawn: z.number().int().nullable(),
  lost: z.number().int().nullable(),
  goalsFor: z.number().int().nullable(),
  goalsAgainst: z.number().int().nullable(),
  goalDifference: z.number().int().nullable(),
  points: z.number().int().nullable(),
  isOwnClub: z.boolean(),
});
export type StandingsRow = z.infer<typeof standingsRowSchema>;

export const standingsTableSchema = z.object({
  id: z.string(),
  competition: z.string(),
  season: z.string().nullable(),
  updatedAt: z.string().nullable(),
  updatedAtEthiopian: z.string().nullable(),
  rows: z.array(standingsRowSchema),
  snapshot: z.boolean(),
  source: sourceRefSchema,
  verification: verificationStatusSchema,
});
export type StandingsTable = z.infer<typeof standingsTableSchema>;

/* -------------------------------------------------------------------------- */
/* News                                                                        */
/* -------------------------------------------------------------------------- */

export const newsArticleSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: localizedTextSchema,
  body: localizedTextSchema,
  /** Body is preserved as original HTML markup from the capture. */
  bodyFormat: z.literal("html"),
  hasRichText: z.boolean(),
  /** Squad badge, e.g. "Senior Men". */
  squad: z.string().nullable(),
  category: z.string().nullable(),
  publishedAt: z.string().nullable(),
  publishedAtRaw: z.string().nullable(),
  coverImage: mediaAssetSchema.nullable(),
  sourceLocale: localeSchema,
  source: sourceRefSchema,
  verification: verificationStatusSchema,
});
export type NewsArticle = z.infer<typeof newsArticleSchema>;

/* -------------------------------------------------------------------------- */
/* Unresolved content register                                                 */
/* -------------------------------------------------------------------------- */

export const unresolvedNoteSchema = z.object({
  area: z.string(),
  detail: z.string(),
  status: verificationStatusSchema,
});
export type UnresolvedNote = z.infer<typeof unresolvedNoteSchema>;

/* -------------------------------------------------------------------------- */
/* Migration manifest / exact counts                                           */
/* -------------------------------------------------------------------------- */

export const contentCountsSchema = z.object({
  htmlFiles: z.number().int(),
  canonicalPages: z.number().int(),
  newsArticles: z.number().int(),
  newsWithRichText: z.number().int(),
  players: z.number().int(),
  playersWithPlaceholderBio: z.number().int(),
  staff: z.number().int(),
  staffWithPlaceholderBio: z.number().int(),
  matches: z.number().int(),
  teams: z.number().int(),
  standingsRows: z.number().int(),
  mediaAssets: z.number().int(),
  images: z.number().int(),
  videos: z.number().int(),
});
export type ContentCounts = z.infer<typeof contentCountsSchema>;

export const languageDistributionSchema = z.object({
  /** HTML `lang` attribute reported by the capture. */
  htmlLangAttribute: z.string().nullable(),
  filesWithEthiopicCharacters: z.number().int(),
  filesWithoutEthiopicCharacters: z.number().int(),
});
export type LanguageDistribution = z.infer<typeof languageDistributionSchema>;

/** The machine-generated migration manifest (see `src/data/generated/`). */
export const migrationManifestSchema = z.object({
  generatedAt: z.string(),
  source: z.string(),
  origin: z.string(),
  counts: contentCountsSchema,
  languageDistribution: languageDistributionSchema,
  unresolved: z.array(unresolvedNoteSchema),
});
export type MigrationManifest = z.infer<typeof migrationManifestSchema>;
