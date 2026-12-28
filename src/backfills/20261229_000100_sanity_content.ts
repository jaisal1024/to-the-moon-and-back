import { nextAfter } from './after';
import { defineBackfill } from './define';
import { importCollection, importPost, verifyContent } from './sanity/import';
import { fetchSanityContent, type SanityCollection, type SanityPost } from './sanity/source';

type Item = { _id: string; collection?: SanityCollection; post?: SanityPost };

const content = () => fetchSanityContent({ dataset: 'production' });
// Documents someone already edited in Payload stay as they are.
const KEEP = { overwrite: false };

/** Creates the published Sanity collections and posts that Payload does not have yet. */
export default defineBackfill<Item>({
  name: '20261229_000100_sanity_content',
  nextBatch: async (_context, cursor) => {
    const { collections, posts } = await content();
    const items: Item[] = [
      ...collections.map((collection) => ({ _id: collection._id, collection })),
      ...posts.map((post) => ({ _id: post._id, post })),
    ];
    const item = nextAfter(items, cursor);
    return item ? { items: [item], cursor: item._id } : null;
  },
  applyBatch: async ({ payload }, items) => {
    for (const { collection, post } of items) {
      if (collection) await importCollection(payload, collection, KEEP);
      if (post) await importPost(payload, post, KEEP);
    }
  },
  verify: async ({ payload }) => verifyContent(payload, await content()),
});
