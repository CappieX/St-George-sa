/**
 * BackgroundLayer — the global stadium atmosphere.
 *
 * One fixed, non-interactive layer that every route shares, mounted once from
 * the root layout. It paints the dark "stadium at night" environment — depth
 * gradient, subtle pitch stripes and geometry, faint pitch markings, soft
 * drifting floodlight pools and a very low-opacity approved crest watermark.
 *
 * The layer sits behind all content (and away from the accessibility tree), so
 * opaque content surfaces read on top of it while transparent sections let the
 * atmosphere through. Motion is limited to a slow ambient drift and is fully
 * neutralised by the global `prefers-reduced-motion` rule.
 */
export function BackgroundLayer() {
  return (
    <div aria-hidden className="sg-atmosphere">
      <div className="sg-atmosphere__pitch" />
      <div className="sg-floodlight sg-floodlight--ivory" />
      <div className="sg-floodlight sg-floodlight--gold" />
      <div className="sg-floodlight sg-floodlight--red" />
      <div className="sg-atmosphere__crest hidden lg:block" />
    </div>
  );
}
