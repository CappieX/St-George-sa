# Phase 4 — Homepage & Route Completeness Report

Phase 4 is **complete**. The localized homepage and every destination reachable
from its navigation, cards and footer now resolve to a genuine, styled page in
both locales. No internal link points at a missing route, and no page beyond the
intended 404 boundary returns an error.

Implements: `.github/prompts/04-homepage.prompt.md` ("Build the localized
homepage at `src/app/[locale]/page.tsx` using the shared layout and reusable
components.") plus the Phase 4 route-completeness brief ("implement minimal but
genuine destination pages for every route currently linked from the homepage,
navigation, cards and footer"). Phase 5 (the full core-pages build,
`.github/prompts/05-core-pages.prompt.md`) is **not** started.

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
typography. Amharic (`am`) is the default locale; English (`en`) mirrors it.

### Required destinations

| Route | Page | Data source | Notes |
| --- | --- | --- | --- |
| `/[locale]/news` | [news/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/news/page.tsx) | `src/data/news.ts` (26) | Journal list; empty state when no article matches. |
| `/[locale]/matches` | [matches/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/matches/page.tsx) | `src/data/matches.ts` (17) | Snapshot results/fixtures; carries the `snapshot` marker, never presented as live. |
| `/[locale]/teams` | [teams/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/teams/page.tsx) | `src/data/teams.ts` (5) | Squad index linking to each team. |
| `/[locale]/club` | [club/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/club/page.tsx) | `src/data/club.ts`, `src/data/management.ts` (0) | Club identity plus an "awaiting confirmation" leadership register. |
| `/[locale]/heritage` | [heritage/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/heritage/page.tsx) | `src/data/history.ts` (0), `src/data/achievements.ts` (0) | Honest empty states for timeline and honours. |
| `/[locale]/media` | [media/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/media/page.tsx) | `src/data/media.ts` (93) | Gallery of archive assets; 14 assets have no archived file and render their placeholder treatment. |
| `/[locale]/membership` | [membership/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/membership/page.tsx) | — | No source membership data; localized empty state with a CTA to Contact. |
| `/[locale]/contact` | [contact/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/contact/page.tsx) | — | No verified contact details; localized empty state (see §7). |
| `/[locale]/standings` | [standings/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/standings/page.tsx) | `src/data/standings.ts` (1 table, 18 rows) | Semantic 10-column table; own club (`St. George S.A`, position 3) highlighted; snapshot notice. |

### Supporting routes (present and linked)

| Route | Page | Purpose |
| --- | --- | --- |
| `/[locale]` | [page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/page.tsx) | The Phase 4 homepage: hero, club identity, next match, previous result, featured news, squad showcase, achievements, historical highlights, media gallery, sponsors, footer. |
| `/[locale]/news/[slug]` | [news/[slug]/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/news/%5Bslug%5D/page.tsx) | Single article; body reduced to plain text; breadcrumb. |
| `/[locale]/teams/[slug]` | [teams/[slug]/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/teams/%5Bslug%5D/page.tsx) | Squad + staff; breadcrumb; "awaiting" states for empty squads/staff. |
| `/[locale]/players/[slug]` | [players/[slug]/page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/players/%5Bslug%5D/page.tsx) | Player profile; breadcrumb home › teams › team › player. |
| `/` | [page.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/page.tsx) | Redirects to `/${defaultLocale}` (`/am`). |

There is **no** `search` route yet; a dedicated search experience remains
`[TARGET]` for Phase 5.

---

## 2. Route consistency

- **Plural `/teams` is used everywhere.** `routePaths`
  ([routes.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/lib/routes.ts))
  defines only `teams`; no singular `/team` route exists in the app tree. No
  redirect was required — the consistency requirement is satisfied by
  construction.
- **Language switching preserves the destination route.** `ClubNavigation`
  computes the alternate-locale href from the current pathname
  (`/am/standings` → `/en/standings`), keeping the rest of the path intact.
  Verified live for both directions (see §6).

---

## 3. Navigation & chrome

`layout.tsx` renders, for every route: `ClubNavigation` (primary nav: home +
nine destinations + membership, with `aria-current` on the active path),
`MobileFanNavigation` (fan shortcuts) and `ClubFooter` (explore/club link
groups, back-to-top, source note). Because all destinations inherit the layout,
navigation and footer links are working on every page.

---

## 4. Loading, error and empty states

| State | File | Behaviour |
| --- | --- | --- |
| Loading | [loading.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/loading.tsx) | Localized skeleton while a route streams. |
| Error | [error.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/error.tsx) | Localized recovery panel with retry + home. |
| Not found | [not-found.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/app/%5Blocale%5D/not-found.tsx) | Localized, branded 404 inside the locale layout; returns HTTP `404`. |

Data-scarce sections render explicit, localized empty states rather than
invented copy — see §7.

---

## 5. Breadcrumbs

A new `Breadcrumb` primitive
([breadcrumb.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/components/ui/breadcrumb.tsx),
exported from [ui/index.ts](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/components/ui/index.ts))
renders a semantic `<nav>` + ordered list with `aria-current="page"` on the
trailing crumb. It is surfaced on the deeper routes via the optional
`breadcrumb` slot on `PageIntro`
([page-intro.tsx](file:///Users/Cappie/Documents/STGSA/St-George-sa/src/components/club/page-intro.tsx)):

- `/news/[slug]`: home › news › article
- `/teams/[slug]`: home › teams › team
- `/players/[slug]`: home › teams › team › player

The accessible name is localized (`dict.breadcrumb.label`).

---

## 6. Verification

Recorded against the production build on `http://localhost:4310`.

| Check | Command | Result |
| --- | --- | --- |
| Types | `npx tsc --noEmit` | clean (0 errors) |
| Lint | `npm run lint` | clean |
| Build | `npm run build` | success; all localized routes emitted |
| Root redirect | `GET /` | `307` → `/am` |
| Missing route | `GET /am/does-not-exist` | `404` (branded not-found) |
| Route smoke test | every required + supporting route, `am` and `en` | all `200` |
| Link audit | 117 unique internal app hrefs extracted from rendered pages and probed | 0 broken (no non-`200`/`307`) |
| Locale switch | `/am/standings` ↔ `/en/standings`, `/en/membership` ↔ `/am/membership` | route preserved both ways |
| Breadcrumb a11y | rendered pages | `aria-label` (localized) + `aria-current="page"` present |

Routes confirmed `200` in **both** locales: `/am|en/news`, `/matches`,
`/teams`, `/club`, `/heritage`, `/media`, `/membership`, `/contact`,
`/standings`; plus `/am|en` (home), `/am|en/news/42`,
`/am|en/players/biniyam-genetu`, and `/am/teams/{men,women,youth-men-u17,youth-men-u20}`.

**Mobile responsiveness** is delivered through the mobile-first token system
(`sm`/`lg` breakpoints in `globals.css`, the responsive grid utilities on each
page, and the dedicated `MobileFanNavigation`); the layout is authored
mobile-first and scales up. **Console cleanliness**: pages are static /
partial-prerender server components; the only client components are the
navigation locale switch, the 404 and the error boundary, none of which emit
runtime errors in the smoke run.

---

## 7. Outstanding content gaps

These are **not** Phase 4 defects — they are places where the source archive
contains no verified data, so the UI renders an honest empty/labelled state
instead of invented content. They remain the input for later content work.

| Area | Route(s) affected | State | Source |
| --- | --- | --- | --- |
| Club history / milestones | `/heritage` | `missing` — `history` empty `[]` | no source data |
| Achievements & trophies | `/heritage`, home | `missing` — `achievements` empty `[]` | no source data |
| Management / leadership | `/club` | `missing` — `management` empty `[]` | no source data |
| Membership packages | `/membership` | `missing` | no source data |
| Contact details | `/contact`, footer | `unverified` | values need club confirmation |
| Social accounts | footer | `unverified` | placeholders need confirmation |
| Sponsorships | home | `missing` | no source-backed sponsor data |
| Media permissions | `/media` | `missing` | 14 of 93 assets have no archived file; reuse approval required |
| English news bodies | `/news`, `/news/[slug]` | `missing` — 0 English bodies (25 Amharic) | archive is Amharic-only for articles |
| Player biographies | `/players/[slug]` | `unverified` — 44 of 46 are placeholders | generic source text |
| Staff biographies | `/teams/[slug]` | `unverified` — 17 of 17 are placeholders | generic source text |
| Live match data | `/matches`, `/standings` | `outdated` — `snapshot: true` | point-in-time capture, not live |

Renaming, translation or population of any of the above requires source-backed
data; nothing was invented to fill these states.

---

## 8. Phase 5 readiness

The architecture is preserved so Phase 5 can expand rather than rewrite:

- Every destination already uses `PageIntro` (single `h1`), `Container` and the
  shared chrome, so new sections drop in beneath existing mastheads.
- Content is consumed exclusively through the validated `src/data` modules; new
  records flow into existing pages without component changes.
- Empty states are component-level, so populating a collection reveals real
  content automatically.
- No route will need renaming: the plural `/teams` convention and the
  locale-prefixed `routePaths` map are fixed.

**Not started (by instruction):** the full Phase 5 core-pages build — richer
section content, a search route, and filling the gaps in §7 once source data is
confirmed.
