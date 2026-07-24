import type { GalleryImage } from "@/types/product";

export const LISTING_ASSET_ROOT = "sidehustle-poliwangi/listings";

export function listingAssetPrefix(userId: string) {
  return `${LISTING_ASSET_ROOT}/${userId}/`;
}

export function isUserListingAsset(publicId: string | null | undefined, userId: string) {
  return Boolean(publicId?.startsWith(listingAssetPrefix(userId)));
}

export function collectProductPublicIds(value: {
  image_public_id?: string | null;
  gallery?: GalleryImage[] | null;
}) {
  return [
    value.image_public_id,
    ...(value.gallery ?? []).map((item) => item.public_id),
  ].filter((publicId): publicId is string => Boolean(publicId));
}

export function extractPublicIdsFromUnknown(value: unknown) {
  if (!value || typeof value !== "object") return [];
  const record = value as Record<string, unknown>;
  const result: string[] = [];

  if (typeof record.image_public_id === "string") {
    result.push(record.image_public_id);
  }

  if (Array.isArray(record.gallery)) {
    for (const item of record.gallery) {
      if (item && typeof item === "object") {
        const publicId = (item as Record<string, unknown>).public_id;
        if (typeof publicId === "string") result.push(publicId);
      }
    }
  }

  return [...new Set(result)];
}
