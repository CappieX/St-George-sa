# Content Migration Report

## Status

Phase 2 (content migration) is **complete**. The audited original content has
been converted into structured, validated TypeScript/JSON data models.

- The source archive under `reference/original-website/` was **not modified**.
- No content was invented. Text that was absent in the source remains `null`.
- Amharic text is preserved verbatim, in the original script, without
  translation or transliteration.
- No page or component was built in this phase.

Implements: Phase 2 brief ("Convert the audited original content into
structured, validated TypeScript/JSON data models").

## Pipeline

| Step | Artefact | Role |
|---|---|---|
| 1. Extract | [migrate-content.mjs](file:///Users/Cappie/Documents/STGSA/St-George-sa/scripts/migrate-content.mjs) | Reads the archived Odoo HTML and emits raw JSON. Idempotent; never writes to the archive. |
| 2. Raw data | [src/data/generated/](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/data/generated) | Intermediate, untyped JSON (one file per domain). |
| 3. Schemas | [content.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/types/content.ts) | Locale-neutral Zod models + TypeScript types. |
| 4. Data API | [src/data/](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/data) | Zod-validated modules that parse the raw JSON at load and export typed collections. |
| 5. Verify | [verify-data.mjs](file:///Users/Cappie/Documents/STGSA/St-George-sa/scripts/verify-data.mjs) | Runs every schema against the JSON and prints reconciliation detail. |

Run the pipeline with:

```bash
node scripts/migrate-content.mjs   # extract
node scripts/verify-data.mjs       # validate + reconcile
```

## Data models created

Source data is fully separated from presentation: every record carries its own
text (Amharic and/or English), media associations, original source URL,
archived file path, and an explicit verification status. No colours, spacing or
component props appear in the models.

| Collection | Type | Module |
|---|---|---|
| Club profile | `ClubProfile` | [club.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/data/club.ts) |
| History milestones | `HistoryMilestone[]` | [history.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/data/history.ts) |
| Achievements | `Achievement[]` | [achievements.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/data/achievements.ts) |
| Management | `ManagementMember[]` | [management.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/data/management.ts) |
| Players | `Player[]` | [players.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/data/players.ts) |
| Coaches / staff | `StaffMember[]` | [staff.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/data/staff.ts) |
| Teams | `Team[]` | [teams.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/data/teams.ts) |
| Matches / events | `Match[]` | [matches.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/data/matches.ts) |
| Standings | `StandingsTable` | [standings.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/data/standings.ts) |
| News | `NewsArticle[]` | [news.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/data/news.ts) |
| Media | `MediaAsset[]` | [media.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/data/media.ts) |
| Manifest | `MigrationManifest` | [manifest.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/data/manifest.ts) |

Every record is validated with Zod on load; the collection is typed, and a
schema failure throws at import time rather than shipping malformed data.

## Exact extracted counts

Audit figures are from `docs/CONTENT_INVENTORY.md`; migrated figures are the
records actually produced and validated in this phase.

| Data source | Phase 1 audit | Phase 2 migrated | Status |
|---|---:|---:|---|
| HTML files inspected | 196 | 196 | extracted |
| Canonical pages | 125 | 125 | extracted |
| Duplicate / variant / back-navigation copies | 71 | 71 | extracted |
| News articles | 26 | 26 | extracted |
| News articles with rich text | 25 | 25 | extracted |
| News articles without a body | 1 | 1 | missing |
| Player profiles | 46 | 46 | extracted |
| Player profiles with placeholder biography | 44 | 44 | unverified |
| Player profiles with a real biography | 2 | 2 | extracted |
| Staff profiles | 17 | 17 | extracted |
| Staff profiles with placeholder biography | 17 | 17 | unverified |
| Event / match canonical captures | 21 | 17 | extracted |
| Team pages | 5 | 5 | extracted |
| Standings rows | 17 | 18 | extracted (corrected) |
| Archived asset entries | 532 | 93 unique | extracted |
| Image element occurrences | 2,519 | 2,538 | extracted (see note) |
| Video elements | 0 | 0 | missing |
| Files containing Ethiopic characters | 108 | 108 | extracted |

### Corrections to the Phase 1 audit

- **Standings rows: 17 → 18.** The audit missed the club's own row because it
  is emitted as `<tr class="is-own">` rather than a bare `<tr>`. The corrected
  table has 18 clubs; St. George S.A sits at position 3.
- **Event / match captures: 21 → 17 migrated records.** The 21 captures are 17
  individual match/event detail pages plus 4 index pages (events, fixtures,
  results, standings). The 4 index pages are not individual fixtures and are
  represented through the matches and standings models.
- **Image element occurrences: 2,519 audit vs 2,538 extracted.** A difference
  of 19 recommendations. The extractor counts every `<img>` occurrence across
  the capture (including shared header/footer chrome that repeats per page);
  the audit figure appears to exclude some shared chrome.

## Data completeness (missing fields)

Counted from the validated collections by `scripts/verify-data.mjs`:

| Field gap | Count |
|---|---:|
| Players without a nationality | 7 |
| Players without a photo | 0 |
| Players without a position | 0 |
| Matches without a Gregorian date | 0 |
| Matches without an Ethiopian date | 1 |
| Matches without a venue | 0 |
| Media assets referenced but not archived | 14 |
| News articles with an Amharic body | 25 |
| News articles with an English body | 0 |
| Teams captured without a squad list | 3 |
| Staff categorised as coaching | 17 |

Model-level constants for this phase:

- `history`, `achievements` and `management` are **empty collections** — the
  archive contained no source data for them, so nothing was migrated and
  nothing was invented.
- `history.json`, `achievements.json` and `management.json` are emitted as
  `[]` for exactly this reason.

## Missing fields still requiring club confirmation

- English translations for all Amharic news and interface content
- Complete player biographies (44 of 46 are the generic placeholder)
- Complete staff biographies (17 of 17 are the generic placeholder)
- Club achievement and trophy evidence (no source data)
- Management hierarchy and names (no source data)
- Official historical milestone chronology (no source data)
- Nationality for the 7 players whose profile omitted it
- Official crest and brand-guideline assets
- Licensed media approvals for photos and cover images
- Contact and social information confirmation
- Verified live football data (the archive is a point-in-time snapshot)

## Unresolved content register

Machine-generated and carried in the manifest (`src/data/generated/manifest.json`):

| Area | Detail | Status |
|---|---|---|
| achievements | No trophy or honour data present in the archive. | missing |
| history | No dated milestone chronology present in the archive. | missing |
| management | No board/executive leadership data present in the archive. | missing |
| translations | Amharic content has no English counterpart and vice versa. | unverified |
| biographies | Player and staff biographies are generic placeholders. | unverified |
| live-data | Fixtures, results and standings are point-in-time snapshots. | outdated |

All migrated match and standings records therefore carry `snapshot: true` and
must not be presented as live data.

## Validation

- `node scripts/migrate-content.mjs` — produces the JSON without touching the archive.
- `node scripts/verify-data.mjs` — all 12 schemas validate: club 1, history 0,
  achievements 0, management 0, players 46, staff 17, teams 5, matches 17,
  standings 1, news 26, media 93, manifest 1.
- `npx tsc --noEmit` — clean.
- `npm run lint` — clean.
- `npm run build` — succeeds.

## Recommended next step

Phase 3 may begin consuming these models. Records marked `unverified`,
`outdated` or `missing` should be surfaced with their status, not silently
presented as confirmed facts, and the empty history/achievements/management
collections must not be populated with invented content.
