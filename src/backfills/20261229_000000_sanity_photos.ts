import { nextAfter } from './after';
import { defineBackfill } from './define';
import { importPhoto, verifyImported } from './sanity/import';
import { fetchSanityContent, photosIn, type SanityPhoto } from './sanity/source';

const photos = async () => photosIn((await fetchSanityContent({ dataset: 'production' })).collections);

/** Copies every photo the Sanity collections use into Media and Blob, one at a time. */
export default defineBackfill<SanityPhoto>({
  name: '20261229_000000_sanity_photos',
  nextBatch: async (_context, cursor) => {
    const photo = nextAfter(await photos(), cursor);
    return photo ? { items: [photo], cursor: photo._id } : null;
  },
  applyBatch: async ({ payload }, items) => {
    for (const photo of items) await importPhoto(payload, photo);
  },
  verify: async ({ payload }) =>
    verifyImported(
      payload,
      'media',
      (await photos()).map(({ _id }) => _id),
    ),
});
