import {
  migrationManifestSchema,
  type ContentCounts,
  type LanguageDistribution,
  type MigrationManifest,
  type UnresolvedNote,
} from "@/types/content";
import rawManifest from "./generated/manifest.json";

/**
 * Validated migration manifest: exact extracted counts, language distribution
 * and the register of unresolved content produced by the Phase 2 extractor.
 */
export const manifest: MigrationManifest = migrationManifestSchema.parse(rawManifest);

export const contentCounts: ContentCounts = manifest.counts;
export const languageDistribution: LanguageDistribution = manifest.languageDistribution;
export const unresolvedContent: readonly UnresolvedNote[] = manifest.unresolved;
