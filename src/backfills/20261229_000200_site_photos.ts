import type { Payload } from 'payload';

import { defineBackfill } from './define';
import { bulkContext, uploadFromUrl } from './upload';

// The photos were files in this repository. A fixed commit keeps them reachable after they are deleted.
const REPO_IMAGES =
  'https://raw.githubusercontent.com/jaisal1024/to-the-moon-and-back/d584c5d44bc2b6e698c4d1d31094a376f0017d32/public/images';

type SitePhoto = { path: string; filename: string; alt: string };

const PORTRAIT: SitePhoto = { path: 'me.png', filename: 'site-portrait.png', alt: 'Picture of the author' };
const ABOUT: SitePhoto[] = [
  {
    path: 'about/surfer.jpg',
    filename: 'site-about-surfer.jpg',
    alt: 'A surfer carrying a board along the beach at dusk',
  },
  { path: 'about/arches.jpg', filename: 'site-about-arches.jpg', alt: 'A person beneath tall blue-tiled arches' },
  { path: 'about/coast.jpg', filename: 'site-about-coast.jpg', alt: 'The sun setting behind dunes along a beach' },
  { path: 'about/palms.jpg', filename: 'site-about-palms.jpg', alt: 'A street lined with palm trees at dusk' },
];
const NOT_FOUND: SitePhoto = {
  path: 'site/not-found.jpg',
  filename: 'site-not-found.jpg',
  alt: 'Underneath the construction',
};

/** Uploads a photo once: an interrupted run may have uploaded it without filling its slot. */
async function upload(payload: Payload, { path, filename, alt }: SitePhoto): Promise<number> {
  const { docs } = await payload.find({
    collection: 'media',
    where: { filename: { equals: filename } },
    limit: 1,
    depth: 0,
  });
  return docs[0]?.id ?? uploadFromUrl(payload, { url: `${REPO_IMAGES}/${path}`, filename, alt });
}

type Slot = 'portrait' | 'aboutPhotos' | 'notFoundPhoto';
const SLOTS: Slot[] = ['portrait', 'aboutPhotos', 'notFoundPhoto'];

/** Moves the portrait, about and 404 photos into the site-photos global, leaving filled slots alone. */
export default defineBackfill<Slot>({
  name: '20261229_000200_site_photos',
  nextBatch: async (_context, cursor) => {
    const index = Number(cursor ?? 0);
    return index < SLOTS.length ? { items: [SLOTS[index]!], cursor: index + 1 } : null;
  },
  applyBatch: async ({ payload }, [slot]) => {
    const current = await payload.findGlobal({ slug: 'site-photos', depth: 0 });
    const fill = (data: Partial<Record<Slot, number | number[]>>) =>
      payload.updateGlobal({ slug: 'site-photos', data: data as object, context: bulkContext() });

    if (slot === 'portrait' && !current.portrait) await fill({ portrait: await upload(payload, PORTRAIT) });
    if (slot === 'notFoundPhoto' && !current.notFoundPhoto) {
      await fill({ notFoundPhoto: await upload(payload, NOT_FOUND) });
    }
    if (slot === 'aboutPhotos' && !current.aboutPhotos?.length) {
      const ids = [];
      for (const photo of ABOUT) ids.push(await upload(payload, photo));
      await fill({ aboutPhotos: ids });
    }
  },
  verify: async ({ payload }) => {
    const { portrait, aboutPhotos, notFoundPhoto } = await payload.findGlobal({ slug: 'site-photos', depth: 0 });
    if (!portrait || !aboutPhotos?.length || !notFoundPhoto) throw new Error('A site photo slot is still empty');
  },
});
