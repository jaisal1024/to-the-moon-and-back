import { describe, expect, it } from 'vitest';

import { blobImageConfig } from './blobImages.mjs';

describe('blobImageConfig', () => {
  it('allows only the store named by a real token, lowercased, and no local IPs', () => {
    expect(blobImageConfig({ BLOB_READ_WRITE_TOKEN: 'vercel_blob_rw_AbC123_sec456' })).toEqual({
      remotePatterns: [{ protocol: 'https', hostname: 'abc123.public.blob.vercel-storage.com' }],
      dangerouslyAllowLocalIP: false,
    });
  });

  it('allows the local emulator and local IPs when the base URL points at it', () => {
    expect(
      blobImageConfig({
        STORAGE_VERCEL_BLOB_BASE_URL: 'http://localhost:3100',
        BLOB_READ_WRITE_TOKEN: 'vercel_blob_rw_emulator_local',
      }),
    ).toEqual({
      remotePatterns: [{ protocol: 'http', hostname: 'localhost', port: '3100' }],
      dangerouslyAllowLocalIP: true,
    });
  });

  it('allows the CI `blob` service by name', () => {
    expect(blobImageConfig({ STORAGE_VERCEL_BLOB_BASE_URL: 'http://blob:3000' }).remotePatterns).toEqual([
      { protocol: 'http', hostname: 'blob', port: '3000' },
    ]);
  });

  it('does not treat a remote base URL as the emulator', () => {
    expect(
      blobImageConfig({
        STORAGE_VERCEL_BLOB_BASE_URL: 'https://files.example.com',
        BLOB_READ_WRITE_TOKEN: 'vercel_blob_rw_store9_secret',
      }),
    ).toEqual({
      remotePatterns: [{ protocol: 'https', hostname: 'store9.public.blob.vercel-storage.com' }],
      dangerouslyAllowLocalIP: false,
    });
  });

  it('allows no remote host without a token or with one it cannot read', () => {
    const none = { remotePatterns: [], dangerouslyAllowLocalIP: false };
    expect(blobImageConfig({})).toEqual(none);
    expect(blobImageConfig({ BLOB_READ_WRITE_TOKEN: 'not-a-blob-token' })).toEqual(none);
  });
});
