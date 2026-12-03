import manifest from "@/content/proof-media-manifest.json";
import { BRAND_DEVELOPMENT_BEATS } from "@/lib/home/brand-development-manifest";

/** This module is server/script-only: do not pass the private manifest to clients. */
export function reviewMedia(id: string) {
  const asset = manifest.find((item) => item.id === id);
  if (asset)
    return {
      src: `/api/proof-media/${id}.webp`,
      fullSrc: `/api/proof-media/${id}-full.webp`,
      smallSrc: `/api/proof-media/${id}-small.webp`,
      width: asset.width,
      height: asset.height,
    };
  const match = /^brand-(\d+)$/.exec(id);
  const board = match ? BRAND_DEVELOPMENT_BEATS[Number(match[1])] : undefined;
  return board
    ? {
        src: board.src,
        fullSrc: board.src,
        width: board.width,
        height: board.height,
      }
    : undefined;
}
export function reviewIdForSource(src: string) {
  const asset = manifest.find(
    (item) => `/api/proof-media/${item.id}.webp` === src,
  );
  if (asset) return asset.id;
  const index = BRAND_DEVELOPMENT_BEATS.findIndex((item) => item.src === src);
  return index >= 0 ? `brand-${index}` : undefined;
}
