import path from 'node:path';

import type { Payload } from 'payload';

/**
 * A fresh req.context for one Local API write. Payload stashes upload state on this object,
 * so a shared one makes later uploads silently skip Blob storage.
 */
export const bulkContext = () => ({ skipRevalidate: true });

type NewPhoto = { url: string; filename?: string; alt: string; sanityId?: string };

/** Downloads an image and adds it to Media, which makes its sizes and blur placeholder. */
export async function uploadFromUrl(payload: Payload, { url, filename, alt, sanityId }: NewPhoto): Promise<number> {
  const res = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`Download failed (${res.status}) for ${url}`);
  const data = Buffer.from(await res.arrayBuffer());
  const doc = await payload.create({
    collection: 'media',
    data: { alt, sanityId },
    file: {
      data,
      size: data.length,
      mimetype: res.headers.get('content-type')?.split(';')[0] ?? 'image/jpeg',
      name: filename ?? path.basename(new URL(url).pathname),
    },
    context: bulkContext(),
  });
  return doc.id;
}
