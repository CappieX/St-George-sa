# Phase 5 — Core Pages Report

Phase 5 is **complete**. Every public route named in the brief now resolves to a
genuine, styled, localized page in both Amharic (`am`, default) and English
(`en`). Each page carries its own SEO metadata, breadcrumbs where it sits below
the top level, and working navigation. No internal link points at a missing
route, and no section was populated with invented content.

Implements: `.github/prompts/05-core-pages.prompt.md` ("Implement the club,
history, achievements, management, team, matches, standings, news, media,
membership, search, and contact routes.") plus the Phase 5 brief ("Implement all
remaining public routes … Reuse the approved components and content models.
Ensure proper Amharic and English localization, SEO metadata, responsive layouts
and working navigation. Do not fabricate information to fill empty sections.").

Two governing decisions were confirmed with the user before implementation:

- **History routes — "add alongside".** New top-level `/history`,
  `/achievements` and `/management` pages were added and the existing
  `/heritage` and `/club` pages were left intact; the two groups cross-link.
  The change is purely additive.
- **Navigation exposure — "footer + in-page links + search icon".** The desktop
  bar stays focused on the busiest sections; the new routes are reachable from
  the footer columns, the mobile disclosure panel, in-page cross-links, and a
  search icon button in the header.

## Status legend

| Marker       | Meaning                                                 |
| ------------ | ------------------------------------------------------- |
| _(unmarked)_ | Implemented and verified in the working tree today.      |
| `[TARGET]`   | Committed direction, not yet built.                     |
| `[PROPOSED]` | Under discussion; no implementation decision has been made. |

---

## 1. Implemented routes

All routes ship under the shared locale layout
([layout.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/layout.tsx)),
so each one carries the same club navigation, fan navigation, footer and
typography.

### New routes added this phase

| Route | Page | Data source | Notes |
| --- | --- | --- | --- |
| `/[locale]/history` | [history/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/history/page.tsx) | `src/data/history.ts` (0) | Timeline surface; renders the honest "awaiting confirmation" empty state. |
| `/[locale]/achievements` | [achievements/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/achievements/page.tsx) | `src/data/achievements.ts` (0) | Honours showcase; honest empty state. |
| `/[locale]/management` | [management/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/management/page.tsx) | `src/data/management.ts` (0) | Leadership register; renders a grid when populated, else a labelled empty state. |
| `/[locale]/coaches` | [coaches/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/coaches/page.tsx) | `src/data/staff.ts` (17) | Coaching-staff index; each card links to the profile. |
| `/[locale]/coaches/[slug]` | [coaches/[slug]/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/coaches/%5Bslug%5D/page.tsx) | `src/data/staff.ts` | Single coach profile via `StaffProfile`; breadcrumb home › coaches › name. |
| `/[locale]/matches/[id]` | [matches/[id]/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/matches/%5Bid%5D/page.tsx) | `src/data/matches.ts` (17) | Match detail: result card + captured fields only, snapshot-labelled. |
| `/[locale]/search` | [search/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/search/page.tsx) | `src/lib/search.ts` index over news, players, staff, teams, matches + pages | Client-side filter over a server-built, already-localized index. |

### Existing routes completed with metadata (see §2)

`/[locale]` (home) · `/news` · `/news/[slug]` · `/matches` · `/teams` ·
`/teams/[slug]` · `/players/[slug]` · `/club` · `/heritage` · `/media` ·
`/membership` · `/contact` · `/standings`.

### Route inventory requested vs. delivered

| Requested in brief | Delivered as |
| --- | --- |
| club | `/[locale]/club` (existing, kept) |
| history | `/[locale]/history` (new) |
| achievements | `/[locale]/achievements` (new) |
| management | `/[locale]/management` (new) |
| team (list) | `/[locale]/teams` (existing) |
| individual player profiles | `/[locale]/players/[slug]` (existing) |
| coaches | `/[locale]/coaches` + `/[locale]/coaches/[slug]` (new) |
| matches | `/[locale]/matches` (existing) |
| match details | `/[locale]/matches/[id]` (new) |
| standings | `/[locale]/standings` (existing) |
| news | `/[locale]/news` (existing) |
| article pages | `/[locale]/news/[slug]` (existing) |
| media | `/[locale]/media` (existing) |
| membership | `/[locale]/membership` (existing) |
| search | `/[locale]/search` (new) |
| contact | `/[locale]/contact` (existing) |

The plural `/teams` convention is preserved; no singular `/team` route exists.

---

## 2. SEO metadata

Before Phase 5 the app emitted **no** per-page metadata anywhere. Every page now
exports `generateMetadata`, built through a single shared helper so titles,
descriptions and language alternates stay consistent.

- Helper: [seo.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/lib/seo.ts)
  — `buildMetadata({ title, description?, path? })`.
  - `title` accepts `Metadata["title"]`, so a plain string flows through the
    root layout template `%s · ቅዱስ ጊዮርጊስ`; the homepage passes
    `{ absolute: dict.brand.fullName }` to bypass it (its title is the club
    name).
  - `alternates.languages` is generated from the locale list and the
    locale-neutral `path`, so `/news` emits `am`/`en` `hreflang` links.
- Detail pages derive their title from the record
  (`resolveLocalized(record.title | record.name, locale)`), falling back to the
  section label when a translation is missing — never inventing a title.
- Article descriptions use `excerpt(body, 160)` from `src/lib/html.ts`.
- No `metadataBase` is configured, so `alternates.languages` emits relative
  `hreflang` links rather than guessing an absolute origin.

---

## 3. Navigation, cross-links & chrome

- **Primary navigation** ([nav-items.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/components/club/nav-items.ts))
  stays focused on nine entries (home, news, matches, teams, club, heritage,
  media, membership, contact) with `aria-current` on the active path.
- **Mobile disclosure panel** lists the full destination index, including the
  new `standings`, `history`, `achievements`, `management`, `coaches` and
  `search` routes, so nothing is unreachable on a small screen.
- **Search icon button** added to [club-navigation.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/components/club/club-navigation.tsx),
  linking to `/[locale]/search` with a localized `aria-label`
  (`dict.search.open`).
- **Footer columns** ([club-footer.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/components/club/club-footer.tsx))
  group the new routes: "Explore" (news, matches, teams, standings, media) and
  "Club" (club, history, achievements, heritage, management, coaches,
  membership, contact).
- **In-page cross-links** use the new reusable `RelatedLinks` component
  ([related-links.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/components/club/related-links.tsx)),
  so sibling destinations are one click apart:
  - `club` → management, heritage
  - `heritage` → history, achievements
  - `history` → achievements, heritage
  - `achievements` → history, heritage
  - `management` → club
  - `coaches` → teams, club
  - `teams` → coaches
  - `matches` → each match detail (`/[locale]/matches/{id}`)
  - `coaches` → each coach profile (`/[locale]/coaches/{slug}`)

---

## 4. New reusable components

| Component | File | Purpose |
| --- | --- | --- |
| `RelatedLinks` | [related-links.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/components/club/related-links.tsx) | Localized "explore" band linking sibling destinations; single source for cross-page navigation. |
| `StaffProfile` | [staff-profile.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/components/club/staff-profile.tsx) | Coach/staff article mirroring `PlayerProfile`; labels placeholder biographies honestly. |
| `SearchExperience` | [search-experience.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/components/club/search-experience.tsx) | Client-side search surface over a pre-built index; accessible `role="search"` form, clear button, explicit empty state. |
| `buildSearchIndex` | [search.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/lib/search.ts) | Server-side, already-localized index over pages, news, players, staff, teams and matches. |

All three components are exported from the club barrel
([components/club/index.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/components/club/index.ts)).

---

## 5. Localization

- Nav labels were extended in both dictionaries
  ([messages.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/i18n/messages.ts)):
  `history`, `achievements`, `management`, `coaches`, `standings`, `search`.
- New interface sections added and mirrored exactly in `am` and `en`:
  `match` (statuses, captured-field labels, not-found copy), `coaches`
  (role/team/nationality/biography, placeholder-bio + empty copy) and `search`
  (placeholder, submit, clear, hint, empty copy, result kinds).
- `Dictionary = typeof am`, so the `en` dictionary is key-checked against the
  Amharic shape at compile time.
- Search results are localized server-side; the client filters an already
  localized list and never resolves content itself.
- `RelatedLinks` labels resolve from `dict.nav` at render time; the configuration
  stays locale-neutral.
- Language switching preserves the current route (verified in §7).

---

## 6. Empty & unverified states

No section was filled with invented club data. Where the archive carries no
verified information, the page states so explicitly and in both languages:

| Section | Behaviour when empty / unverified |
| --- | --- |
| `history` timeline | `LegacyTimeline` empty state (dashed card + `missing` badge). |
| `achievements` showcase | `AchievementsShowcase` empty state. |
| `management` register | Dashed `Users` empty card with `dict.management.emptyTitle`/`emptyBody`. |
| `coaches` list | Dashed `UserCog` empty state when the collection is empty (currently populated). |
| Coach biography | `StaffProfile` labels all placeholder bios (`member.biographyIsPlaceholder`) with `dict.coaches.placeholderBio`. |
| Match detail | Renders only captured fields; `null` fields are omitted; snapshot badge + notice. |
| Search | Records with no resolvable title are skipped rather than shown untitled; explicit empty-results state. |

---

## 7. Verification

Recorded against the production build.

| Check | Command | Result |
| --- | --- | --- |
| Types | `npx tsc --noEmit` | clean (0 errors) |
| Lint | `npm run lint` | clean |
| Build | `npm run build` | success; **286** prerendered pages |
| Route smoke test | 20 routes × 2 locales | **40/40** returned `200` |
| Unknown route | `GET /am/does-not-exist` | `404` (branded, localized) |
| Link audit | cross-links on club/heritage/teams/matches/coaches | all resolve (`200`) |
| Locale switch | `am` ↔ `en` on the new routes | route preserved |
| Nav labels | both locales | en: Achievements/Coaches/History/Leadership/Search/Standings; am: ስኬቶች/አሰልጣኞች/ታሪክ/አመራር/ፍለጋ/ሰንጠረዥ |

Sample paths confirmed `200` in both locales include
`/am|en/coaches/milutin-serdojvice`, `/am|en/matches/1`, `/am|en/news/42`,
`/am|en/players/biniyam-genetu` and `/am|en/teams/men`.

**Note on generated route types.** Adding new `/[locale]/…` routes makes
`npx tsc --noEmit` fail until the route types are regenerated — the newly added
segments are not yet in `AppRoutes`, which surfaces as
`Type '"/[locale]/x"' does not satisfy the constraint 'AppRoutes'`. Running
`npm run build` regenerates `.next/types` and clears it; the subsequent
`tsc --noEmit` is clean. This is the same known-stale-types behaviour recorded in
earlier phases.

---

## 8. Outstanding content gaps

These are **not** Phase 5 defects — they are places where the source archive
holds no verified data, so the UI renders an honest empty/labelled state. They
are the input for later content work and remain unchanged from Phase 4 except
where noted.

| Area | Route(s) affected | State | Source |
| --- | --- | --- | --- |
| Club history / milestones | `/history`, `/heritage` | `missing` — `history` empty `[]` | no source data |
| Achievements & trophies | `/achievements`, `/heritage` | `missing` — `achievements` empty `[]` | no source data |
| Management / leadership | `/management`, `/club` | `missing` — `management` empty `[]` | no source data |
| Membership packages | `/membership` | `missing` | no source data |
| Contact details | `/contact`, footer | `unverified` | values need club confirmation |
| Social accounts | footer | `unverified` | placeholders need confirmation |
| Sponsorships | home | `missing` | no source-backed sponsor data |
| Media permissions | `/media` | `missing` | 14 of 93 assets have no archived file; reuse approval required |
| English news bodies | `/news`, `/news/[slug]` | `missing` — 0 English bodies (25 Amharic) | archive is Amharic-only for articles |
| Player biographies | `/players/[slug]` | `unverified` — 44 of 46 are placeholders | generic source text |
| Staff biographies | `/coaches/[slug]`, `/teams/[slug]` | `unverified` — 17 of 17 are placeholders | generic source text |
| Staff categorisation | `/coaches` | `unverified` — all 17 staff are `coaching` | source gives no role split |
| Live match data | `/matches`, `/matches/[id]`, `/standings` | `outdated` — `snapshot: true` | point-in-time capture, not live |

Populating any of the above requires source-backed data; nothing was invented to
fill these states.

---

## 9. Phase 6 readiness

- Every route uses `PageIntro` (single `h1`), `Container` and the shared chrome,
  so richer content drops in beneath existing mastheads without structural
  change.
- Content is consumed exclusively through the validated `src/data` modules;
  publishing new records reveals real content automatically (empty states are
  component-level).
- The `RelatedLinks`, `StaffProfile` and search index are collection-driven, so
  they extend as data grows.
- No route renames are required: the plural `/teams` convention and the
  locale-prefixed `routePaths` map are fixed.
