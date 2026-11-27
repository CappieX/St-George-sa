# Testing Report

## Phase 7 — Progressive Web App (2026-11-27)

Executed against the production build (`npm run build` then
`npm run start -- --hostname 127.0.0.1 --port 4311`).

| Check | Command / action | Result |
| --- | --- | --- |
| Lint | `npm run lint` | clean |
| Types | `npx tsc --noEmit` | clean |
| Production build | `npm run build` | success |
| Service worker syntax | `node --check public/sw.js` | clean |
| Manifest | Browser fetch of `/manifest.webmanifest` | `200`, standalone, `/am` start URL |
| Install icons | Production endpoint checks | All 4 PNG icon paths returned `200` |
| Worker | Browser registration | Active and controlling the page |
| Public offline page | Browser Cache Storage | `/am` cached and available after an offline reload |
| Uncached offline route | Navigate to `/am/club` with network disabled | Bilingual offline fallback rendered |
| Restricted route policy | Visit `/am/membership` and `/am/search?q=member` | Neither route entered the public page cache |
| Cache headers | Production homepage response | `X-PWA-Cacheable: public`; `Cache-Control: public, max-age=0, must-revalidate` |

This was a desktop Chromium browser test using localhost. Native installation
was **not** tested on a physical Android or iOS device. Repeat the install and
offline checks on Android Chrome and iOS Safari before release; see
`docs/PWA.md` for platform-specific limitations.

## Phase 6 — functionality (2026-11-27)

Executed against the production build (`next build` then `next start -p 4311`).
Full detail: [PHASE_6_REPORT.md](file:///Users/Cappie/Documents/STGSA/St-George-sa/docs/PHASE_6_REPORT.md).

| Check | Command | Result |
| --- | --- | --- |
| Lint | `npm run lint` | clean |
| Build | `npm run build` | success |
| Types | `npx tsc --noEmit` (after build) | clean (0 errors) |

> Adding new `/[locale]/…` routes leaves the generated route types stale, so a
> bare `tsc --noEmit` fails with `Type '"/[locale]/x"' does not satisfy the
> constraint 'AppRoutes'` until `npm run build` regenerates `.next/types`. After
> the build the type check is clean. Same known behaviour as prior phases.

### Route smoke test — both locales

23 paths were probed; **all returned `200`**:

`/am` · `/en` · `/am|en/search` · `/am|en/news` · `/am|en/matches` ·
`/am|en/media` · `/am|en/contact` · `/am|en/standings` ·
`/am|en/players/biniyam-genetu` · `/am/matches/1` · `/am/news/42` ·
`/am/teams/men` · `/am/coaches` · `/am/management` · `/am/achievements` ·
`/am/history`

### Global search — cross-language

- `/en/search` embeds the index (titles + cross-language keywords in the RSC
  payload); kind facets render once a query is present.
- `/am/search` contains the **English-only** player name "Biniyam Genetu",
  confirming the Amharic index is searchable with English terms (and vice
  versa). Amharic nav terms (e.g. `ስኬቶች`) appear in the Amharic index.

### Filters & data-state labels

| Surface | Evidence (rendered HTML) |
| --- | --- |
| `/en/matches` | "Live unavailable" band, "Completed result" / "Archive" badges, "Status" phase group |
| `/am/matches` | `በቀጥታ የለም`, `የተጠናቀቀ ውጤት`, `ሁኔታ` |
| `/en/news` | "Filter by category" group, "All squads", squad badges ("Senior Men") |
| `/am/news` | `በምድብ ማጣራት` |
| `/en/media` | 60 tiles labelled "Open media full size"; "Media viewer" dialog label |
| `/am/media` | `ሚዲያ በሙሉ መጠን ክፈት` |
| `/am|en/players/biniyam-genetu` | prev/next + team `Squad members` nav |

The **competition** filter row is correctly hidden (the archive collapses to a
single base competition); the **scheduled** phase count is a truthful `0`
(no archived match has `status: "scheduled"`).

### Locale switching

Verified the header control preserves the current route:
`/am/news/42` ↔ `/en/news/42`, `/am/media` ↔ `/en/media` (the
`href`/`hreflang` pair is emitted on each page).

### Validated contact form

`/am|en/contact` renders a `<form>` with `name`/`email`/`subject`/`message`
(`message` field present), the required-field note, and the integration notice.
The server action validates via the shared Zod schema; with
`CONTACT_FORM_ENDPOINT` unset it returns the explicit `unconfigured` outcome
rather than pretending to deliver.

### Accessibility spot checks

- Mobile menu toggle carries `aria-expanded` and `aria-controls`; the panel
  closes on Escape, locks body scroll, and returns focus to the toggle.
- Media viewer is a native `<dialog>` (platform focus trap + Escape), with
  ArrowLeft/ArrowRight stepping and labelled controls.
- Filter/segment controls render as `<button aria-pressed>` inside labelled
  `role="group"` containers.
- Contact field errors use `aria-invalid`, `aria-describedby` and
  `role="alert"`.

---

## Phase 5 — core pages (2026-11-27)

Executed against the production build (`next build` then `next start`).
Full detail and per-route inventory: [PHASE_5_REPORT.md](file:///Users/Cappie/Documents/STGSA/St-George-sa/docs/PHASE_5_REPORT.md).

| Check | Command | Result |
| --- | --- | --- |
| Types | `npx tsc --noEmit` | clean (0 errors) |
| Lint | `npm run lint` | clean |
| Build | `npm run build` | success; 286 prerendered pages |
| Root redirect | `GET /` | `307` → `/am` |
| Unknown route | `GET /am/does-not-exist` | `404` (branded, localized) |

> Adding new `/[locale]/…` routes leaves the generated route types stale, so a
> bare `tsc --noEmit` reports `Type '"/[locale]/x"' does not satisfy the
> constraint 'AppRoutes'` until `npm run build` regenerates `.next/types`. After
> the build the type check is clean. Same known behaviour as prior phases.

### Route smoke test — both locales

Every route named in the brief returned `200` under both `/am` and `/en` — 20
routes × 2 locales = **40/40**:

`/history` · `/achievements` · `/management` · `/coaches` · `/coaches/[slug]` ·
`/matches` · `/matches/[id]` · `/standings` · `/news` · `/news/[slug]` ·
`/media` · `/membership` · `/search` · `/contact` · `/club` · `/heritage` ·
`/teams` · `/teams/[slug]` · `/players/[slug]`

Sample concrete paths: `/am|en/coaches/milutin-serdojvice`, `/am|en/matches/1`,
`/am|en/news/42`, `/am|en/players/biniyam-genetu`, `/am|en/teams/men`.

### Internal-link & cross-link audit

Cross-links were verified on the rendered pages — all resolve `200`:

- `club` → `/am/management`, `/am/heritage`
- `heritage` → `/am/history`, `/am/achievements`
- `teams` → `/am/coaches`
- `matches` → `/am/matches/{1,10,11}`
- `coaches` → `/am/coaches/{slug}`

### SEO metadata

Every page now emits `generateMetadata` via the shared `buildMetadata` helper:
a localized title (through the `%s · ቅዱስ ጊዮርጊስ` template, or absolute on the
homepage), a description, and `alternates.languages` `hreflang` links for `am`
and `en`.

### Locale switching

`am` ↔ `en` confirmed on the new routes: the destination route is preserved when
the locale changes.

### Localized navigation labels

| Locale | Achievements | Coaches | History | Leadership | Search | Standings |
| --- | --- | --- | --- | --- | --- | --- |
| `en` | Achievements | Coaches | History | Leadership | Search | Standings |
| `am` | ስኬቶች | አሰልጣኞች | ታሪክ | አመራር | ፍለጋ | ሰንጠረዥ |

### Accessibility spot checks

- Search renders an accessible `role="search"` form with a labelled input, a
  clear control and an explicit empty-results state.
- Coach profiles and match details render a single `h1` (via `PageIntro` /
  `StaffProfile` `headingLevel="h1"`); breadcrumbs carry a localized
  `aria-label` with `aria-current="page"` on the trailing crumb.

---

## Phase 4 — homepage & route completeness (2026-11-27)

Executed against the production build (`next build` then `next start -p 4310`).
Full detail and per-route inventory: [PHASE_4_REPORT.md](file:///Users/Cappie/Documents/STGSA/St-George-sa/docs/PHASE_4_REPORT.md).

| Check | Command | Result |
| --- | --- | --- |
| Types | `npx tsc --noEmit` | clean |
| Lint | `npm run lint` | clean |
| Build | `npm run build` | success |
| Root redirect | `GET /` | `307` → `/am` |
| Unknown route | `GET /am/does-not-exist` | `404` (branded, localized) |

### Route smoke test — both locales

Every required destination returned `200` under both `/am` and `/en`:

`/news` · `/matches` · `/teams` · `/club` · `/heritage` · `/media` ·
`/membership` · `/contact` · `/standings`

Plus the supporting routes: `/am|en` (home), `/am|en/news/42`,
`/am|en/players/biniyam-genetu`, and `/am/teams/{men,women,youth-men-u17,youth-men-u20}`.

### Internal-link audit

117 unique internal application hrefs were extracted from the rendered pages
and probed individually. **0 broken** — every link resolved `200` (or `307` for
the root redirect). No href pointed at a missing route.

### Locale switching

`/am/standings` ↔ `/en/standings` and `/en/membership` ↔ `/am/membership`
confirmed: the destination route is preserved when the locale changes.

### Accessibility spot checks

Breadcrumbs render a localized `aria-label` with `aria-current="page"` on the
trailing crumb; primary navigation marks the active path with `aria-current`.
