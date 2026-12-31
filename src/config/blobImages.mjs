// The `images` settings next.config.mjs needs for Payload media. Plain .mjs because the
// Next config imports it before any TypeScript is compiled.

const EMULATOR_HOSTS = ['localhost', '127.0.0.1', 'blob'];

/**
 * Which hosts next/image may optimize from, decided from the environment.
 *
 * - Blob emulator (docker-compose `blob`): that host only. Next 16 refuses to optimize
 *   images from private IPs by default, so local IPs are allowed here and nowhere else:
 *   localhost in development, or the `blob` service name inside the CI e2e container.
 * - A real store: its public host only, derived from the token the same way
 *   @payloadcms/storage-vercel-blob builds file URLs. Allowing one host stops next/image
 *   from optimizing images out of anyone else's Blob store.
 * - Neither: no remote host. Uploads are on local disk and served from this origin.
 *
 * @param {{ STORAGE_VERCEL_BLOB_BASE_URL?: string, BLOB_READ_WRITE_TOKEN?: string }} env
 * @returns {{ remotePatterns: { protocol: 'http' | 'https', hostname: string, port?: string }[], dangerouslyAllowLocalIP: boolean }}
 */
export function blobImageConfig(env) {
  const base = env.STORAGE_VERCEL_BLOB_BASE_URL ? new URL(env.STORAGE_VERCEL_BLOB_BASE_URL) : null;
  if (base && EMULATOR_HOSTS.includes(base.hostname)) {
    const protocol = base.protocol === 'https:' ? 'https' : 'http';
    return {
      remotePatterns: [{ protocol, hostname: base.hostname, port: base.port }],
      dangerouslyAllowLocalIP: true,
    };
  }
  const storeId = env.BLOB_READ_WRITE_TOKEN?.match(/^vercel_blob_rw_([a-z\d]+)_[a-z\d]+$/i)?.[1];
  return {
    remotePatterns: storeId
      ? [{ protocol: 'https', hostname: `${storeId.toLowerCase()}.public.blob.vercel-storage.com` }]
      : [],
    dangerouslyAllowLocalIP: false,
  };
}
