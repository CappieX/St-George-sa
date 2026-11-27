// Temporary Phase 2 verification: executes the Zod schemas against the
// generated JSON to prove the data modules validate at runtime.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const content = await import("../src/types/content.ts");

const load = (name) =>
  JSON.parse(readFileSync(fileURLToPath(new URL(`../src/data/generated/${name}.json`, import.meta.url)), "utf8"));

const checks = [
  ["club", z.array(content.clubProfileSchema), "club"],
  ["history", z.array(content.historyMilestoneSchema), "history"],
  ["achievements", z.array(content.achievementSchema), "achievements"],
  ["management", z.array(content.managementMemberSchema), "management"],
  ["players", z.array(content.playerSchema), "players"],
  ["staff", z.array(content.staffMemberSchema), "staff"],
  ["teams", z.array(content.teamSchema), "teams"],
  ["matches", z.array(content.matchSchema), "matches"],
  ["standings", z.array(content.standingsTableSchema), "standings"],
  ["news", z.array(content.newsArticleSchema), "news"],
  ["media", z.array(content.mediaAssetSchema), "media"],
  ["manifest", content.migrationManifestSchema, "manifest"],
];

let failed = 0;
for (const [label, schema, file] of checks) {
  try {
    const result = schema.parse(load(file));
    const n = Array.isArray(result) ? result.length : 1;
    console.log(`ok   ${label.padEnd(14)} ${n} record(s)`);
  } catch (err) {
    failed += 1;
    console.log(`FAIL ${label}`);
    console.log(err.issues ? JSON.stringify(err.issues, null, 2) : err);
  }
}
console.log(failed === 0 ? "\nAll schemas validated." : `\n${failed} schema(s) failed.`);

// Reconciliation detail used by docs/CONTENT_MIGRATION_REPORT.md.
const media = load("media");
const matches = load("matches");
const players = load("players");
const staff = load("staff");
const news = load("news");
const teams = load("teams");
const table = load("standings")[0];
const tally = (rows, key) =>
  JSON.stringify(rows.reduce((acc, row) => ((acc[row[key]] = (acc[row[key]] ?? 0) + 1), acc), {}));

console.log("\nReconciliation detail");
console.log(`media assets without archivePath : ${media.filter((m) => !m.archivePath).length}`);
console.log(`media kinds                      : ${tally(media, "kind")}`);
console.log(`matches without Gregorian date   : ${matches.filter((m) => !m.dateGregorian).length}`);
console.log(`matches without Ethiopian date   : ${matches.filter((m) => !m.dateEthiopian).length}`);
console.log(`matches without venue            : ${matches.filter((m) => !m.venue.am && !m.venue.en).length}`);
console.log(`match event types                : ${tally(matches, "eventType")}`);
console.log(`players without position         : ${players.filter((p) => !p.position).length}`);
console.log(`players without nationality      : ${players.filter((p) => !p.nationality).length}`);
console.log(`players without photo            : ${players.filter((p) => !p.photo).length}`);
console.log(`players with real biography      : ${players.filter((p) => !p.biographyIsPlaceholder).length}`);
console.log(`staff categories                 : ${tally(staff, "category")}`);
console.log(`news without cover image         : ${news.filter((n) => !n.coverImage).length}`);
console.log(`news with English body           : ${news.filter((n) => n.body.en).length}`);
console.log(`news with Amharic body           : ${news.filter((n) => n.body.am).length}`);
console.log(`teams without a squad            : ${teams.filter((t) => t.isEmpty).length}`);
console.log(`standings rows / own club rows   : ${table.rows.length} / ${table.rows.filter((r) => r.isOwnClub).length}`);

process.exit(failed === 0 ? 0 : 1);
