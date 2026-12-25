import { photoStrip } from "@/content/home";
import { galleryGroups, media } from "@/content/media";
import {
  mediaSchema,
  photoStripSchema,
  type Photo,
  type PhotoGroup,
} from "@/lib/schemas";

const registry = mediaSchema.parse(media);

/** Returns null for a photo that is held back. An unknown key is a mistake, so it fails the build. */
export async function getPhoto(key: string, standIn?: string): Promise<Photo | null> {
  const item = registry[key];
  if (!item) throw new Error(`Photo "${key}" is not registered in src/content/media.ts`);
  if (!item.publish) return standIn ? getPhoto(standIn) : null;
  const { width, height, alt, focal } = item;
  return { key, src: `/images/church/${key}.jpg`, width, height, alt, focal };
}

/** For photos a layout cannot do without. */
export async function requirePhoto(key: string): Promise<Photo> {
  const photo = await getPhoto(key);
  if (!photo) throw new Error(`Photo "${key}" is held back, but this layout needs it. Choose another one.`);
  return photo;
}

async function getPhotos(keys: string[]): Promise<Photo[]> {
  const photos = await Promise.all(keys.map((key) => getPhoto(key)));
  return photos.filter((photo) => photo !== null);
}

export async function getGallery(): Promise<PhotoGroup[]> {
  const groups = await Promise.all(
    galleryGroups.map(async (name) => ({
      name,
      photos: await getPhotos(Object.keys(registry).filter((key) => registry[key]?.group === name)),
    })),
  );
  return groups.filter((group) => group.photos.length > 0);
}

export async function getPhotoStrip(): Promise<{ top: Photo[]; bottom: Photo[] }> {
  const rows = photoStripSchema.parse(photoStrip);
  return { top: await getPhotos(rows.top), bottom: await getPhotos(rows.bottom) };
}
