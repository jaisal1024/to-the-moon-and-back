import type { Media } from 'src/payload-types';

export type MediaImage = {
  /** The largest generated size, or the original when none was generated. */
  src: string;
  /** Every generated size by width; missing when none was generated. */
  srcSet?: string;
  /** Dimensions of the original, for its aspect ratio. */
  width?: number;
  height?: number;
  alt: string;
  /** Tiny inline preview shown while the photo loads; missing on media uploaded before it existed. */
  blurDataURL?: string;
};

/**
 * Turns a Media document into what an `<img>` needs. The browser picks a file from
 * `srcSet`, and every candidate is a finished file in Blob, so nothing is resized on request.
 * Returns null for unpopulated relations (an id instead of a document).
 */
export function mediaImage(media: Media | number | null | undefined): MediaImage | null {
  if (!media || typeof media === 'number') return null;

  // Payload stores a skipped size with every field null rather than leaving it out. And an
  // original smaller than a size is kept at its own width, so several sizes can share one.
  const urlByWidth = new Map<number, string>();
  for (const size of Object.values(media.sizes ?? {})) {
    if (size?.url && size.width) urlByWidth.set(size.width, size.url);
  }
  const candidates = [...urlByWidth].sort(([a], [b]) => a - b);

  const src = candidates.at(-1)?.[1] ?? media.url;
  if (!src) return null;
  return {
    src,
    srcSet: candidates.map(([width, url]) => `${url} ${width}w`).join(', ') || undefined,
    width: media.width ?? undefined,
    height: media.height ?? undefined,
    alt: media.alt,
    blurDataURL: media.blurDataUrl ?? undefined,
  };
}
