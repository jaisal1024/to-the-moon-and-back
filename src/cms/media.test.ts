import type { Media } from 'src/payload-types';
import { describe, expect, it } from 'vitest';

import { mediaImage } from './media';

const SKIPPED = { url: null, width: null, height: null, mimeType: null, filesize: null, filename: null };

const media = (overrides: Partial<Media> = {}): Media =>
  ({
    id: 1,
    alt: 'Two surfers',
    url: 'https://blob.example/original.jpg',
    width: 6000,
    height: 3376,
    // Out of order on purpose: the database decides the key order, not the ladder.
    sizes: {
      w1280: { url: 'https://blob.example/1280.webp', width: 1280, height: 720 },
      w400: { url: 'https://blob.example/400.webp', width: 400, height: 225 },
    },
    updatedAt: '',
    createdAt: '',
    ...overrides,
  }) as Media;

describe('mediaImage', () => {
  it('lists every size by width, falls back to the largest, and keeps the original dimensions', () => {
    expect(mediaImage(media())).toEqual({
      src: 'https://blob.example/1280.webp',
      srcSet: 'https://blob.example/400.webp 400w, https://blob.example/1280.webp 1280w',
      width: 6000,
      height: 3376,
      alt: 'Two surfers',
    });
  });

  it('leaves out sizes Payload stored as nulls', () => {
    const image = mediaImage(media({ sizes: { ...media().sizes, w2560: SKIPPED } }));
    expect(image?.src).toBe('https://blob.example/1280.webp');
    expect(image?.srcSet).not.toContain('null');
  });

  it('lists a width once when a small original fills several sizes', () => {
    const own = { url: 'https://blob.example/small.webp', width: 1000, height: 600 };
    expect(mediaImage(media({ sizes: { w1280: own, w1600: own } }))?.srcSet).toBe(
      'https://blob.example/small.webp 1000w',
    );
  });

  it('uses the original, without a srcSet, when no size was generated', () => {
    const image = mediaImage(media({ sizes: { w400: SKIPPED } }));
    expect(image?.src).toBe('https://blob.example/original.jpg');
    expect(image?.srcSet).toBeUndefined();
  });

  it('returns null for unpopulated relations and missing media', () => {
    expect(mediaImage(42)).toBeNull();
    expect(mediaImage(null)).toBeNull();
    expect(mediaImage(media({ url: null, sizes: {} }))).toBeNull();
  });

  it('passes the blur placeholder through when the media has one', () => {
    const blurDataUrl = 'data:image/webp;base64,AAAA';
    expect(mediaImage(media({ blurDataUrl }))?.blurDataURL).toBe(blurDataUrl);
    expect(mediaImage(media({ blurDataUrl: null }))?.blurDataURL).toBeUndefined();
  });
});
