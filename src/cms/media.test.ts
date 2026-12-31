import type { Media } from 'src/payload-types';
import { describe, expect, it } from 'vitest';

import { mediaSource } from './media';

const media = (overrides: Partial<Media> = {}): Media =>
  ({
    id: 1,
    alt: 'Two surfers',
    url: 'https://blob.example/original.jpg',
    width: 6000,
    height: 3376,
    sizes: {
      w960: { url: 'https://blob.example/w960.webp', width: 960, height: 540 },
      w1600: { url: 'https://blob.example/w1600.webp', width: 1600, height: 900 },
    },
    updatedAt: '',
    createdAt: '',
    ...overrides,
  }) as Media;

describe('mediaSource', () => {
  it('uses the requested size', () => {
    expect(mediaSource(media(), 'w960')).toEqual({
      src: 'https://blob.example/w960.webp',
      width: 960,
      height: 540,
      alt: 'Two surfers',
    });
  });

  it('defaults to 1600px', () => {
    expect(mediaSource(media())?.src).toBe('https://blob.example/w1600.webp');
  });

  it('falls back to the original when the size was not generated', () => {
    expect(mediaSource(media(), 'w2560')).toMatchObject({ src: 'https://blob.example/original.jpg', width: 6000 });
  });

  it('falls back to the original when Payload stored the skipped size as nulls', () => {
    const skipped = { url: null, width: null, height: null, mimeType: null, filesize: null, filename: null };
    const withSkipped = media();
    withSkipped.sizes = { ...withSkipped.sizes, w2560: skipped };
    expect(mediaSource(withSkipped, 'w2560')).toMatchObject({ src: 'https://blob.example/original.jpg', width: 6000 });
  });

  it('returns null for unpopulated relations and missing media', () => {
    expect(mediaSource(42)).toBeNull();
    expect(mediaSource(null)).toBeNull();
    expect(mediaSource(media({ url: null, sizes: {} }))).toBeNull();
  });

  it('passes the blur placeholder through when the media has one', () => {
    const blurDataUrl = 'data:image/webp;base64,AAAA';
    expect(mediaSource(media({ blurDataUrl }), 'w960')?.blurDataURL).toBe(blurDataUrl);
    expect(mediaSource(media({ blurDataUrl: null }), 'w960')?.blurDataURL).toBeUndefined();
  });
});
