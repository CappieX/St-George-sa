# Saint George FC — Design System

> The original visual language for the Saint George Sports Club rebuild.
> **Implements:** `.github/prompts/03-design-system.prompt.md` ("Extract the club
> visual system into reusable tokens and components, and document it in
> `docs/DESIGN_SYSTEM.md`.") and `.github/copilot-instructions.md`
> ("Preserve the club's red, gold, and black identity… accessible semantic
> HTML, responsive layouts, and `next/image`").

## Status legend

| Marker        | Meaning                                                            |
| ------------- | ------------------------------------------------------------------ |
| _(unmarked)_  | Implemented and in the working tree today.                         |
| `[TARGET]`    | Committed direction, not yet built.                                |
| `[PROPOSED]`  | Under discussion; no implementation decision has been made.        |

---

## 1. Principles

1. **Original, not a template.** Nothing here is derived from the legacy Odoo
   markup or from a stock football theme. The crest, the palette treatment, the
   heritage→gold hairline and the typographic pairing are authored for this club.
2. **Data is not design.** Content comes only from the validated modules in
   `src/data`. Components resolve bilingual fields and render explicit empty
   states; they never invent copy. See §9.
3. **Tokens, not values.** Components consume named tokens. No component
   hard-codes a brand hex, a radius or a duration.
4. **Amharic first.** Amharic (`am`) is the default locale and the Ethiopic face
   is the default reading face for `:lang(am)`. See §8.
5. **Accessible by construction.** Semantic landmarks, visible focus,
   `prefers-reduced-motion` respected, and verification surfaced rather than
   hidden.

---

## 2. Brand foundations

| Role                | Token family   | Anchor value | Intent                                       |
| ------------------- | -------------- | ------------ | -------------------------------------------- |
| Heritage red        | `heritage-*`   | `#B51F2B`    | Primary. Fighting spirit, primary actions.   |
| Club yellow         | `club-*`       | `#FFD43B`    | Secondary. The crest's golden thread.        |
| Heritage gold       | `gold-*`       | `#C9A227`    | Metallic accent for achievement/legacy cues. |
| Charcoal            | `charcoal-*`   | `#17171A`    | Supporting dark. Stages, headers, ink.       |
| Ivory               | `ivory-*`      | `#FAF6EC`    | Supporting light. The warm archival page.    |

Each family is a full ramp so that hover/active/ring states never reach for an
ad-hoc colour.

---

## 3. Design tokens

All tokens live in one place — [globals.css](../src/app/globals.css) — declared
inside Tailwind v4's `@theme`. That single declaration both defines the CSS
custom properties **and** generates the matching utilities (`bg-heritage-500`,
`text-title`, `rounded-pill`, `ease-sg-out`, …). The `next/font` families are
bound through a second `@theme inline` block.

### 3.1 Colour

**Heritage red** (`--color-heritage-*`)

| Step | Value     | Step | Value     |
| ---- | --------- | ---- | --------- |
| 50   | `#FCF0F1` | 500  | `#B51F2B` |
| 100  | `#F7DCDF` | 600  | `#9C1A25` |
| 200  | `#EEB6BB` | 700  | `#7C141D` |
| 300  | `#E08A92` | 800  | `#5E0F16` |
| 400  | `#CE5561` | 900  | `#3F0A0F` |

**Club yellow** (`--color-club-*`)

| Step | Value     | Step | Value     |
| ---- | --------- | ---- | --------- |
| 50   | `#FFFAE6` | 400  | `#FFD43B` |
| 100  | `#FFF3C2` | 500  | `#F0BE12` |
| 200  | `#FFE88A` | 600  | `#C99A0A` |
| 300  | `#FFDD5C` | 700  | `#9C7607` |
|      |           | 800  | `#6E5305` |

**Heritage gold** (`--color-gold-*`): `300 #E3C766`, `500 #C9A227`, `700 #977618`.

**Charcoal** (`--color-charcoal-*`): `50 #F4F4F5`, `100 #E6E6E9`, `300 #8A8A93`,
`500 #55555E`, `700 #3A3A41`, `800 #26262B`, `900 #17171A`.

**Ivory** (`--color-ivory-*`): `50 #FFFDF8`, `100 #FAF6EC`, `200 #F3ECE0`,
`300 #E7DCC8`, `400 #D9CDB6`.

**Semantic aliases** — these are what components actually reference, so a theme
change is a one-line edit:

| Token                  | Maps to          | Used for                              |
| ---------------------- | ---------------- | ------------------------------------- |
| `--color-background`   | `ivory-100`      | Page canvas                           |
| `--color-surface`      | `#FFFFFF`        | Cards, panels                         |
| `--color-surface-muted`| `ivory-200`      | Quiet sections, inset wells           |
| `--color-foreground`   | `charcoal-900`   | Primary text                          |
| `--color-muted`        | `#6B6B73`        | Secondary text, metadata              |
| `--color-border`       | `#E4DBC9`        | Hairlines, card outlines              |
| `--color-ring`         | `heritage-500`   | Focus ring                            |
| `--color-accent`       | `club-400`       | Accent fills                          |

**Dark scope.** A `[data-theme="dark"]` block re-points the semantic aliases for
hero/matchday stages (charcoal surfaces, ivory text). It is a scoped utility,
not a site-wide dark mode. A full user-selectable theme is `[PROPOSED]`.

### 3.2 Typography scale

| Utility        | Size                  | Line-height | Notes                     |
| -------------- | --------------------- | ----------- | ------------------------- |
| `text-micro`   | `0.6875rem`           | `1rem`      | `0.14em` tracking; labels |
| `text-caption` | `0.8125rem`           | `1.25rem`   | Meta                      |
| `text-body-sm` | `0.9375rem`           | `1.5rem`    | Dense body                |
| `text-body`    | `1rem`                | `1.7rem`    | Default body              |
| `text-body-lg` | `1.125rem`            | `1.9rem`    | Lead paragraphs           |
| `text-lead`    | `1.3125rem`           | `2.1rem`    | Standfirst / motto        |
| `text-title-sm`| `1.5rem`              | `1.9rem`    | Card titles               |
| `text-title`   | `1.875rem`            | `2.2rem`    | Section titles            |
| `text-heading` | `2.25rem`             | `2.5rem`    | Page headings             |
| `text-display-sm`| `2.75rem`           | `3rem`      | Feature numbers           |
| `text-display` | `3.5rem`              | `3.6rem`    | Poster figures            |
| `text-hero`    | `clamp(2.75rem,7vw,6rem)` | `1.02`  | Hero only                 |

### 3.3 Spacing rhythm

| Token                  | Value    | Used for                              |
| ---------------------- | -------- | ------------------------------------- |
| `--spacing-gutter`     | `1.5rem` | Horizontal page padding               |
| `--spacing-section`    | `5rem`   | Standard vertical section rhythm      |
| `--spacing-section-lg` | `7.5rem` | Emphatic (hero) vertical rhythm       |

The default Tailwind numeric scale (`gap-6`, `p-8`, …) remains available for
intra-component spacing; the three named tokens govern page-level rhythm.

### 3.4 Radius

`xs 0.375rem` · `sm 0.625rem` · `md 0.875rem` · `lg 1.25rem` · `xl 1.75rem` ·
`2xl 2.25rem` · `pill 999px`. Buttons and chips are always `pill`; editorial
surfaces are `lg`/`xl`; profile shells are `2xl`.

### 3.5 Elevation

| Token                | Used for                          |
| -------------------- | --------------------------------- |
| `--shadow-card`      | Default raised surface            |
| `--shadow-raised`    | Hover lift on interactive cards   |
| `--shadow-brand`     | Heritage-red glow under primary CTA |
| `--shadow-inset-gold`| Inset gold rule (crest/insignia)  |

---

## 4. Responsive breakpoints

| Token            | Min width | Typical use                                    |
| ---------------- | --------- | ---------------------------------------------- |
| `--breakpoint-xs`| `24rem`   | Large phones                                   |
| `--breakpoint-sm`| `40rem`   | Small tablets; two-column card grids           |
| `--breakpoint-md`| `48rem`   | Tablets                                        |
| `--breakpoint-lg`| `64rem`   | Desktop; bottom bar hands off to the top nav   |
| `--breakpoint-xl`| `80rem`   | Full club navigation disclosure                |
| `--breakpoint-2xl`| `96rem`  | Wide editorial canvas (`Container size="wide"`) |

Breakpoint policy:

- **Mobile first.** Everything works at `xs`; enhancements are added upward.
- **`lg`** is the navigation hinge: `MobileFanNavigation` is `lg:hidden`, and the
  membership CTA appears on the desktop bar at `lg`.
- **`xl`** is where the full nine-destination `ClubNavigation` opens; below it the
  same list is reachable through the disclosure panel.

---

## 5. Layout rules

- **Container.** Every section aligns to [`Container`](../src/components/ui/container.tsx):
  `narrow` (`max-w-3xl`), `default` (`max-w-6xl`), `wide` (`max-w-[88rem]`),
  with `px-5 sm:px-8` gutters.
- **Section rhythm** comes from `py-section` / `py-section-lg`, not ad-hoc
  padding.
- **Logical properties.** RTL-safe utilities (`ps-*`, `ms-*`, `start-*`,
  `border-s`) are preferred so the layout survives a future RTL locale. The
  timeline uses a CSS grid rail for the same reason.
- **Touch safety.** Interactive targets in the mobile bars are ≥ 40px tall and
  sit above `env(safe-area-inset-bottom)`.

---

## 6. Motion principles

| Token                | Value / duration                  | Intent                        |
| -------------------- | --------------------------------- | ----------------------------- |
| `--ease-sg-out`      | `cubic-bezier(.22,1,.36,1)`       | Entering content (default)    |
| `--ease-sg-in-out`   | `cubic-bezier(.65,0,.35,1)`       | Symmetric transitions         |
| `--ease-sg-spring`   | `cubic-bezier(.34,1.56,.64,1)`    | Deliberate overshoot accents  |
| `--animate-reveal-up`| `reveal-up .7s ease-sg-out`       | Section reveal                |
| `--animate-fade-in`  | `fade-in .6s ease-sg-out`         | Overlay fade                  |
| `--animate-rise`     | `rise .9s ease-sg-out`            | Hero-on-load                  |
| `--animate-pulse-soft`| `pulse-soft 3s ease-in-out`      | Liveliness (live/scroll hints)|
| `--animate-marquee`  | `marquee 34s linear infinite`     | Fixture/ticker strip          |

Rules:

1. **Motion is confirmatory, never required.** Content is fully legible with
   animation disabled.
2. **`prefers-reduced-motion: reduce` neutralises everything.** `globals.css`
   collapses all animation/transition durations and disables smooth scrolling
   for those users. This is a global base-layer guarantee, not per-component.
3. **One duration family.** Transitions use `duration-300`/`duration-500` with an
   `ease-sg-*` curve — no bespoke timings.

---

## 7. Components

### 7.1 Primitives — `src/components/ui/`

| Component          | Notes                                                                 |
| ------------------ | --------------------------------------------------------------------- |
| `Container`        | Gutter-aware, three widths, `as`-polymorphic.                         |
| `Button` / `buttonClass` | Variants `primary · secondary · outline · ghost · ink`; sizes `sm · md · lg`. `buttonClass` lets `<Link>`s render identically to buttons. |
| `Badge`            | Uppercase micro pill; tones `neutral · heritage · yellow · gold · outline · ink`. |
| `VerificationBadge`| Renders the record's `VerificationStatus`; see §9.                    |
| `Card` + `CardMedia · CardBody · CardMeta · CardTitle` | The one editorial surface; `interactive` adds the hover lift. |
| `SectionHeading`   | Eyebrow + heritage→gold rule + title + description + action; `tone` and `headingLevel` control semantics. |
| `Stat`             | Display figure + label, light/dark tone.                              |
| `Chip`             | Filter/segment pill with `aria-pressed`.                              |
| `ClubCrest`        | Original SVG mark; `decorative` renders it as a hidden watermark.     |
| `MediaImage`       | The single image primitive: `next/image` + `fill`, resolves via `mediaSrc`, degrades to the crest placeholder on missing/failed assets; `aspect` ∈ `video · square · portrait · wide · tall`. |

### 7.2 Feature components — `src/components/club/`

Each is data-driven, `locale`-aware (defaults to Amharic) and renders honest
empty states. All are React Server Components except the two navigations, which
need client state.

| Component | Type | Purpose |
| --------- | ---- | ------- |
| `LegacyHero` | server | Full-bleed charcoal stage: crest watermark, Ethiopic display name, motto, facts (founded / home ground / supporters), CTAs, optional scroll hint. |
| `ClubNavigation` | **client** | Sticky club bar: crest + wordmark, nine destinations (full at `xl`), locale switch, membership CTA, disclosure panel below `xl`. Active route marked with `aria-current`. |
| `MobileFanNavigation` | **client** | `lg:hidden` five-thumb bottom bar (home · matches · news · media · club), safe-area aware, always labelled. |
| `MatchdayExperience` | server | Matchday stage: featured fixture (or an explicit "to be confirmed" state), latest results, and the captured league-table snapshot with the club's own row highlighted. |
| `MatchResultCard` | server | One fixture in `feature` (poster) or `compact` (row) density; both calendars, venue, kick-off, snapshot + verification badges. Detects which side is Saint George. |
| `ClubJournal` | server | Editorial card grid from `newsArticles`; optional `squad` filter and `limit`; title-less records are skipped, never faked. |
| `PlayerProfile` | server | Portrait (crest fallback) + shirt-number seal, meta (squad link, position, nationality + flag, shirt), and biography — placeholder bios are replaced with an explicit note. |
| `LegacyTimeline` | server | Chronology with a grid rail; **empty by default** because the archive held no dated milestones — renders an "awaiting confirmation" state. |
| `MediaGallery` | server | Dense 2/3/4-column grid of photos and clips; kind badge, gradient caption, play affordance; broken assets fall back to the crest. |

Import everything from the barrel:

```tsx
import {
  ClubNavigation,
  MobileFanNavigation,
  LegacyHero,
  MatchdayExperience,
  MatchResultCard,
  ClubJournal,
  PlayerProfile,
  LegacyTimeline,
  MediaGallery,
} from "@/components/club";
```

---

## 8. Internationalization & the Amharic default

- **Locale model:** `am` (default) and `en`, defined in
  [i18n/config.ts](../src/i18n/config.ts). `defaultLocale = "am"`, and the root
  route redirects to `/am`.
- **Fonts:** `Manrope` carries Latin text and numeric/statistical data;
  `Noto_Sans_Ethiopic` carries Amharic. Both are self-hosted through
  `next/font`, bound to `--font-manrope` / `--font-noto-ethiopic`. The
  `@layer base` rule `:lang(am) { font-family: var(--font-ethiopic); line-height: 1.85; }`
  automatically switches the reading face and adds Ethiopic-appropriate leading.
- **Interface copy** (nav labels, buttons, section framing) lives in
  [i18n/messages.ts](../src/i18n/messages.ts) — Amharic-first with an English
  mirror. It carries **no club facts**.
- **Content resolution** is separate: `resolveLocalized(text, locale)`
  ([lib/localized.ts](../src/lib/localized.ts)) walks the fallback chain
  (`am → en`, or `en → am`) and returns `null` when neither side exists.
- **`<html lang dir>`** is set from `localeMeta[defaultLocale]`.

`next-intl` is present as a dependency but **unused** today; the current
lightweight layer keeps every route a Server Component. Adopting `next-intl`
runtime providers is `[PROPOSED]`.

---

## 9. Content-integrity contract

The Phase 1 audit produced a verification taxonomy, and the design surfaces it
instead of hiding it:

- Every record carries a `verification` status (`extracted · source-captured ·
  unverified · outdated · missing`) rendered by `VerificationBadge`.
- Point-in-time data (fixtures, results, standings) is labelled with the
  snapshot badge and the snapshot notice.
- **Empty is a valid state.** `history`, `achievements` and `management` are
  empty because the archive had nothing; the timeline renders an explicit
  "awaiting confirmation" panel. **No unverified history or honours are
  invented.**
- Placeholder biographies (`biographyIsPlaceholder`) are replaced with an "on
  its way" note and the `unverified` badge, never shown as authored copy.
- Media referenced but not archived degrades to the branded crest placeholder.

---

## 10. Accessibility

- Semantic landmarks and heading order (`header`, `nav`, `main`, `section`,
  `article`, `dl`, `ol`, `table` with `scope`/`caption`).
- Visible `:focus-visible` ring (`--color-ring`) on all interactive elements.
- Navigation marks the active route with `aria-current="page"`; the mobile menu
  button exposes `aria-expanded`/`aria-controls`; decorative art is
  `aria-hidden`.
- `prefers-reduced-motion` is honoured globally (§6).
- Colour is never the sole carrier of meaning: snapshot, verification and labels
  are textual.

---

## 11. File map

```
src/app/globals.css                  tokens, base layer, keyframes, dark scope
src/app/layout.tsx                   font binding, <html lang dir>, metadata
src/i18n/config.ts                   locales, default (am), meta, fallback chain
src/i18n/messages.ts                 interface dictionary (am + en)
src/lib/{cn,localized,media,routes,html}.ts   presentation utilities
src/components/ui/*                  primitives (§7.1)
src/components/club/*                feature components (§7.2)
```

---

## 12. Verification

Run after any change:

```bash
npx tsc --noEmit   # types
npm run lint       # eslint
npm run build      # production build
```

Current status: typecheck clean; design tokens, primitives and the nine feature
components implemented and type-checked. Route wiring for these components
belongs to the homepage and core-pages phases (`04-homepage`, `05-core-pages`)
and is `[TARGET]`.
