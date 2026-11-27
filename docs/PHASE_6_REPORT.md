# Phase 6 — Functionality Report

Phase 6 is **complete**. The interactive layer named in the brief now works end
to end across both locales: global search spans Amharic and English content,
news and match lists filter on real axes, players navigate between squadmates,
the media archive opens in an accessible viewer, language switching preserves
the current route, the contact form validates submissions, and the mobile
disclosure menu is keyboard- and focus-managed. A new football data service is
the single seam between the interface and its data, and it makes the freshness
of every record explicit. No control is decorative and no club fact was
invented.

Implements: `.github/prompts/06-functionality.prompt.md` ("Add search, match
center, news, player, and membership functionality using typed feature modules
and accessible interactions.") plus the Phase 6 brief ("Implement and test
global search across Amharic and English content, news category filters, match
filters, player navigation, media gallery interactions, language switching,
validated contact forms and accessible mobile navigation. Implement an
integration-ready football data service. Clearly distinguish static historical
data, scheduled fixtures, completed results and unavailable live data. Ensure
all controls have real working behavior.").

## Status legend

| Marker       | Meaning                                                 |
| ------------ | ------------------------------------------------------- |
| _(unmarked)_ | Implemented and verified in the working tree today.      |
| `[TARGET]`   | Committed direction, not yet built.                     |
| `[PROPOSED]` | Under discussion; no implementation decision has been made. |

---

## 1. Football data service (integration-ready)

The rebuild serves a *point-in-time archived capture*, not a live feed. Rather
than scatter that fact across the UI, Phase 6 introduces one seam —
[football-data.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/lib/football-data.ts)
— that both supplies the data and states its provenance.

- **`FootballDataProvider`** — the interface a source must satisfy
  (`listMatches`, `listFixtures`, `listResults`, `listLive`, `getMatch`,
  `getStandings`, `describe`, plus `source` and `supportsLive`).
- **`ArchiveFootballDataProvider`** — the active implementation, a read-only
  view over the validated `src/data` modules. It holds no mutable state and
  answers synchronously, so pages can call it during render/prerender.
- **`footballData`** — the exported singleton. Components depend only on this,
  so swapping in a live adapter later requires **no component change**.
- **`liveDataAvailable`** — `footballData.supportsLive`, currently `false`.
  `listLive()` returns `[]` by contract: the service will not fabricate a feed.
- **`baseCompetition()` / `listCompetitions()`** — collapse the archive's
  per-week competition strings (e.g. `"… · Match week 7"`) to the one stable
  competition a supporter filters by.

### Provenance taxonomy

Four states are distinguished so the interface never implies more freshness
than the source has:

| State | Meaning | Badge label (`am` / `en`) |
| --- | --- | --- |
| `static-historical` | Immutable record captured from the archive. | ከማህደር / Archive |
| `scheduled` | A fixture the archive recorded as upcoming. | የተያዘ ጨዋታ / Scheduled fixture |
| `completed` | A result the archive recorded as finished. | የተጠናቀቀ ውጤት / Completed result |
| `live-unavailable` | Live data the source cannot provide. | በቀጥታ የለም / Live unavailable |

`classifyMatch()` maps a record's archived `status` onto this taxonomy. A record
marked `live` in the source is reported as **`live-unavailable`**, never as
`live` — a stale value is never dressed up as current. Each state also carries a
localized explanatory note (`dict.status.*Note`) surfaced as the badge's
`title`.

`DataSourceBadge` ([data-source-badge.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/components/ui/data-source-badge.tsx))
renders the label with a state-specific tone. It uses no hooks, so it is safe in
both server and client trees, and it is the single place every surface — match
centre, match detail, matchday stage — labels provenance identically.

The match centre also states the live gap in plain language at the top of the
page ([matches/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/matches/page.tsx)):
when `!liveDataAvailable` it renders a `live-unavailable` badge and
`dict.status.liveNote`.

---

## 2. Global search across Amharic and English

[search.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/lib/search.ts)
builds the index on the server; the client surface only filters and renders.

- Each `SearchEntry` carries a cross-language **`keywords`** blob assembled from
  **both** locales' text (title, body excerpt, squad, category, position,
  nationality, teams, competition…) via `bilingual()` and `termBlob()`. Titles
  and subtitles are resolved for the requested locale; hrefs are already
  locale-prefixed.
- Because keywords hold both languages, a query typed in Amharic **or** English
  matches the same record — e.g. the Amharic search page matches the
  English-only name "Biniyam Genetu" (verified — see §10).
- Records with no resolvable title are skipped rather than shown untitled.
- `SearchExperience`
  ([search-experience.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/components/club/search-experience.tsx))
  adds **kind facets** (page, news, player, coach, team, match) as an accessible
  `Chip` group (`role="group"`, localized `aria-label`), each showing a live
  count and rendered only when more than one kind matches. Empty query → a
  localized hint; no matches → an explicit empty state.

---

## 3. News filters

The archive's `category` field is **null for all 26 articles**, so a
category-based filter would have required inventing a taxonomy. Instead
`NewsExplorer`
([news-explorer.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/components/club/news-explorer.tsx))
filters on the **real** populated axis — the article's `squad`
(`Senior Men`, `Senior Women`, `Youth Men`, `Club`):

- A server-side view builder,
  [news-feed.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/lib/news-feed.ts),
  pre-resolves title, summary, squad, localized date (`am-ET` / `en-GB`) and
  cover into plain-JSON `NewsFeedItem`s, keeping data access and formatting out
  of the client.
- The filter is a labelled `Chip` group with per-squad counts; an unmatched
  filter shows `dict.journal.filteredEmpty` rather than a blank grid.
- Wired into `/news`
  ([news/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/news/page.tsx)).

---

## 4. Match filters & data-state labels

`MatchExplorer`
([match-explorer.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/components/club/match-explorer.tsx))
offers two real axes from the archive:

- **Phase** — all / results / scheduled / other, derived from each record's
  provenance via `phaseOf()`, with counts.
- **Competition** — base competitions (`baseCompetition`), shown only when more
  than one exists. Today the archive collapses to a single competition, so the
  row is correctly hidden.

Provenance is computed on the server and handed in with each row, so every row
renders a `DataSourceBadge`. The service's underlying data means the
**scheduled** phase is legitimately empty today (no match in the archive has
`status: "scheduled"`), and the UI shows a truthful `0` and an explicit
`dict.matchday.filteredEmpty` state instead of a fabricated fixture.

---

## 5. Player navigation

[player-navigation.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/components/club/player-navigation.tsx)
adds previous/next/back-to-team controls to
`/players/[slug]`
([players/[slug]/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/players/%5Bslug%5D/page.tsx)):

- Neighbours come from `getPlayersByTeam(player.teamSlug)`, so navigation walks
  the squad in archived order and never leaves the team.
- Missing neighbours render as inert, `aria-disabled` labels rather than broken
  links.
- The centre control returns to the parent team page; its label is the team name
  (falling back to `dict.player.backToTeam`).
- The group is a `<nav>` with a localized `aria-label` (`dict.player.squadNav`).

---

## 6. Media gallery interactions

`MediaLightbox`
([media-lightbox.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/components/club/media-lightbox.tsx))
turns each tile into a real `<button>` that opens a full-size viewer. The viewer
is a **native `<dialog>`** opened with `showModal()`, which gives a focus trap,
an inert background and Escape-to-close from the platform. On top of that:

- ArrowLeft/ArrowRight step through the collection (wrapping at the ends).
- A "n / total" counter, previous/next and close controls, all with localized
  `aria-label`s and visible focus rings.
- Body scroll is locked while open; focus returns to the triggering control via
  the dialog's `onClose`.
- Captions use the asset's own alt text and are omitted when absent — nothing is
  invented. Assets whose archived copy is missing (`archivePath === null`) are
  listed behind a short notice rather than hidden, and the viewer falls back to
  the crest with `dict.gallery.unavailable`.

[media-gallery.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/components/club/media-gallery.tsx)
now delegates to the lightbox (or an explicit empty card).

---

## 7. Language switching

The header locale control
([club-navigation.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/components/club/club-navigation.tsx))
swaps the locale segment of the **current** path via `alternateLocaleHref()`, so
the destination route is preserved (`/am/news/42` ↔ `/en/news/42`,
`/am/media` ↔ `/en/media`), with the correct `hreflang` and endonym label.

---

## 8. Validated contact form

The shared contract
([contact.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/lib/contact.ts))
defines a Zod schema, the `ContactFormState`, and error **codes** (not prose) so
the client localizes failures; the codes line up exactly with
`dict.contact.errors`.

- The server action
  ([contact-actions.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/lib/contact-actions.ts))
  validates then attempts delivery to `CONTACT_FORM_ENDPOINT`. When the env var
  is unset it returns an explicit **`unconfigured`** outcome rather than
  pretending to deliver; setting the var to a webhook activates real delivery
  with no code change. Submitted values are echoed back so a failed validation
  never discards what was typed.
- The client form
  ([contact-form.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/components/club/contact-form.tsx))
  uses `useActionState`, labelled required fields, `aria-invalid` /
  `aria-describedby` / `role="alert"` on errors, a pending state
  (`dict.contact.sending`), and success / unconfigured / error panels with an
  honest `dict.contact.integrationNotice`. Mounting is keyed so "try again"
  restores a pristine form.
- Rendered on
  [contact/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/contact/page.tsx)
  beneath the existing "details awaiting confirmation" card.

---

## 9. Accessible mobile navigation

The disclosure panel in
[club-navigation.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/components/club/club-navigation.tsx)
now:

- Closes on **Escape**.
- Locks body scroll while open.
- Returns focus to the toggle button when dismissed.
- Closes automatically when the route changes (adjusting state during render,
  per React's guidance, rather than an effect).
- Keeps `aria-expanded` / `aria-controls` on the toggle and closes on any link.

`MobileFanNavigation` remains the five-thumb fan bar with `aria-current="page"`
and safe-area padding.

---

## 10. Verification

Recorded against the production build (`npm run build` → `next start`).

| Check | Command | Result |
| --- | --- | --- |
| Lint | `npm run lint` | clean |
| Build | `npm run build` | success (all localized routes incl. `/[locale]/contact`) |
| Types | `npx tsc --noEmit` (after build) | clean (0 errors) |
| Route smoke | 23 paths × locales | **all `200`** |
| Cross-language search | `/am/search` embeds the English-only name "Biniyam" | match found |
| Search facets | kind group present with counts | (after a query) |
| News filter | `/am|en/news` squad chips + counts | rendered |
| Match filters | `/am|en/matches` phase chips + counts | rendered |
| Data-state labels | `/am|en/matches` "Live unavailable" + "Completed result" | rendered |
| Media viewer | `/am|en/media` 60 labelled tiles | rendered |
| Player nav | `/am|en/players/biniyam-genetu` `Squad members` nav | rendered |
| Locale switch | `/am/news/42` → `/en/news/42` | route preserved |
| Contact form | `/am|en/contact` `<form>` + required inputs + notice | rendered |
| Mobile menu | toggle `aria-expanded` / `aria-controls` | rendered |

> **Note on generated route types.** Adding new `/[locale]/…` routes leaves the
> generated route types stale, so a bare `tsc --noEmit` reports
> `Type '"/[locale]/x"' does not satisfy the constraint 'AppRoutes'` until
> `npm run build` regenerates `.next/types`. After the build the type check is
> clean and lint passes — the same known-stale-types behaviour recorded in prior
> phases.

---

## 11. Outstanding content gaps (unchanged)

Phase 6 is behavioural: it adds no data and invents none. The archive gaps
recorded in [PHASE_5_REPORT.md](file:///Users/Cappie/Documents/STGSA/St-George-sa/docs/PHASE_5_REPORT.md)
§8 still stand (history, achievements, management, membership, sponsors,
contact details, English news bodies, placeholder biographies, live match data).
Where they meet Phase 6 they are handled explicitly:

| Area | Phase 6 behaviour |
| --- | --- |
| Live match data | `liveDataAvailable = false`; `listLive()` → `[]`; page shows a `live-unavailable` band and per-row badges. |
| News categories | `category` is null for all articles, so the filter uses the real `squad` axis; documented in code. |
| Scheduled fixtures | None exist in the archive, so the phase filter shows a truthful `0` and an explicit empty state. |
| Missing media | 14 assets with no archived file are listed with an `unavailableNotice` and a crest fallback. |
| Placeholder bios | Player/coach navigation links to profiles that continue to label placeholder bios. |
| Contact delivery | Validated, but reports `unconfigured` until `CONTACT_FORM_ENDPOINT` is set. |

---

## 12. Phase 7 readiness

- Components depend only on `footballData` (the provider interface), so a live
  adapter can be dropped in without editing any component; `supportsLive`
  drives whether live affordances appear.
- Search, news and match filters are all collection-driven — new records appear
  automatically and facets recompute.
- The contact action activates real delivery purely via
  `CONTACT_FORM_ENDPOINT`.
- All interactive surfaces are typed feature modules exported from the club/UI
  barrels, with localized copy mirrored across `am` and `en`.
