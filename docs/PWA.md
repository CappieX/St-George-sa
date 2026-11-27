# Progressive Web App

## Installability

- The App Router generates `/manifest.webmanifest`.
- The manifest starts at `/am`, uses `standalone` display and the proposed
  heritage red theme color.
- Install icons are generated from the archived Saint George crest without
  changing the crest artwork.
- Android/Chromium browsers can show the browser's native install prompt when
  their installability criteria are met.
- iOS Safari does not expose `beforeinstallprompt`; the app provides the
  supported **Share → Add to Home Screen** instructions instead.

## Offline and cache policy

`public/sw.js` uses the browser Cache API directly; no Workbox dependency is
needed. It:

- Caches same-origin, versioned Next.js static files and `/icons/`.
- Uses network-first navigation for an explicit list of public locale routes.
- Caches a page only when the server marks it `X-PWA-Cacheable: public` and
  its response is a successful HTML response without private/no-store caching
  directives. `next.config.ts` marks those pages as public and revalidatable;
  any route still returned with `no-store` is deliberately not cached.
- Excludes query-string routes, search, membership, contact, management, APIs,
  non-GET requests and all cross-origin resources.
- Uses a bounded public page cache (80 entries), with a bilingual offline
  document when the network is unavailable.
- Keeps no user/account/API response in Cache Storage.

Any future private or authenticated feature must remain outside both the
explicit route allowlist in `public/sw.js` and the public header matchers in
`next.config.ts`. Never add an API or authenticated route to these lists.

## Updates

The worker does not activate a waiting update automatically. It presents an
update action; the current page reloads only after the user accepts. Old caches
with the Saint George cache prefixes are removed after the new worker activates.

## Browser support and limitations

- Service workers require HTTPS, except on localhost.
- Android Chrome/Chromium supports native installation when eligible.
- iOS/iPadOS Safari supports Add to Home Screen installation; the browser
  controls the action and does not provide a programmatic install prompt.
- iOS browsers use WebKit and may impose different storage quotas/eviction
  behavior than Chromium.
- Offline mode serves previously opened and explicitly cacheable public
  documents. It does not make uncached routes, search, form submissions,
  account data or live match data available offline.
- The app cannot guarantee Cache Storage retention if the browser or device
  evicts site data.

Installation and offline smoke testing should be repeated on physical Android
Chrome and iOS Safari devices before release. Local browser automation can
verify the manifest, worker and cache policy, but cannot certify native
installation on every mobile OS version.

## Validation performed

The production build was linted, type-checked and built successfully. In a
desktop Chromium browser on localhost, the manifest loaded, the worker
activated, all four icon endpoints returned `200`, a public homepage survived
an offline reload, and an uncached public route displayed the bilingual offline
fallback. Membership and query-string search pages were confirmed absent from
the public page cache. Physical Android/iOS installation was not tested.
