import type { MediaAsset } from "@/types/content";

/**
 * Resolves the renderable source for a media asset.
 *
 * During the Phase 2 migration every asset kept both its original remote URL
 * (`sourceUrl`) and, when captured, a local archive path. This helper returns
 * the original URL, which is the single source the rebuild currently renders.
 * Re-hosting the archived binaries under the club's own domain is a deployment
 * concern and is intentionally not decided here.
 */
export function mediaSrc(asset: MediaAsset | null | undefined): string | null {
  if (!asset) return null;
  return asset.sourceUrl || null;
}

/** True when the asset is expected to render (has a resolvable source). */
export function isRenderableMedia(asset: MediaAsset | null | undefined): boolean {
  return mediaSrc(asset) !== null;
}
