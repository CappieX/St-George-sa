import { z } from "zod";
import { mediaAssetSchema, type MediaAsset } from "@/types/content";
import rawMedia from "./generated/media.json";

/**
 * Unique media assets referenced across the archive. `archivePath` is `null`
 * when the asset was referenced but not captured locally (a broken/missing
 * asset reference — see the migration report).
 */
export const mediaAssets: readonly MediaAsset[] = z.array(mediaAssetSchema).parse(rawMedia);

export const missingMediaAssets: readonly MediaAsset[] = mediaAssets.filter(
  (asset) => asset.archivePath === null,
);

const mediaById = new Map(mediaAssets.map((asset) => [asset.id, asset]));

export function getMediaAssetById(id: string): MediaAsset | undefined {
  return mediaById.get(id);
}
