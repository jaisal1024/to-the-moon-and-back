import type { Payload } from 'payload';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import sanityPhotos from './20261229_000000_sanity_photos';
import sanityContent from './20261229_000100_sanity_content';
import sitePhotos from './20261229_000200_site_photos';
import { nextAfter } from './after';
import type { Backfill, Cursor } from './define';
import { portableTextToLexical } from './sanity/portableTextToLexical';
import { photosIn } from './sanity/source';

// Real unless a test replaces a result.
vi.mock('./sanity/portableTextToLexical', { spy: true });

type Doc = Record<string, unknown> & { id: number };

/** Enough of the Local API for the backfills: find by equality or `in`, create, and one global. */
function fakePayload() {
  const docs: Record<string, Doc[]> = { media: [], collections: [], posts: [] };
  const global: Record<string, unknown> = {};
  const contexts: unknown[] = [];
  const payload = {
    find: async ({ collection, where }: { collection: string; where: Record<string, Record<string, unknown>> }) => {
      const [[field, test]] = Object.entries(where) as [[string, { equals?: unknown; in?: unknown[] }]];
      return {
        docs: docs[collection]!.filter((doc) => (test.in ? test.in.includes(doc[field]) : doc[field] === test.equals)),
      };
    },
    create: async (args: { collection: string; data: object; file?: { name: string }; context: unknown }) => {
      contexts.push(args.context);
      const doc = { ...args.data, filename: args.file?.name, id: docs[args.collection]!.length + 1 };
      docs[args.collection]!.push(doc);
      return doc;
    },
    findGlobal: async () => global,
    updateGlobal: async ({ data }: { data: object }) => Object.assign(global, data),
  };
  return { payload: payload as unknown as Payload, docs, global, contexts };
}

async function runAll(backfill: Backfill, payload: Payload) {
  let cursor: Cursor | null = null;
  for (;;) {
    const batch = await backfill.nextBatch({ payload }, cursor);
    if (!batch) break;
    await backfill.applyBatch({ payload }, batch.items);
    cursor = batch.cursor;
  }
  await backfill.verify?.({ payload });
}

const asset = (id: string) => ({ _id: id, url: `https://cdn.example/${id}.jpg`, originalFilename: `${id}.jpg` });
const CONTENT = {
  collections: [
    {
      _id: 'c2',
      _createdAt: '2023-01-02T00:00:00Z',
      title: 'Coast',
      slug: 'coast',
      photos: [{ title: 'Pier', asset: asset('p2') }, { asset: asset('p1') }, { title: 'Deleted', asset: null }],
    },
    { _id: 'c1', _createdAt: '2023-01-01T00:00:00Z', title: 'City', slug: 'city', photos: [{ asset: asset('p1') }] },
  ],
  posts: [{ _id: 'b1', _createdAt: '2023-01-03T00:00:00Z', title: 'Hello', slug: 'hello', body: [] }],
};

const downloads: string[] = [];
beforeEach(() => {
  downloads.length = 0;
  vi.stubGlobal('fetch', async (input: URL | string) => {
    const url = String(input);
    if (new URL(url).hostname.endsWith('.api.sanity.io')) return Response.json({ result: CONTENT });
    downloads.push(url);
    return new Response('image', { headers: { 'content-type': 'image/jpeg' } });
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('photosIn', () => {
  it('lists a shared photo once, falling back to the collection title for alt text', () => {
    expect(photosIn(CONTENT.collections).map(({ _id, alt }) => [_id, alt])).toEqual([
      ['p2', 'Pier'],
      ['p1', 'Coast'],
    ]);
  });
});

describe('nextAfter', () => {
  it('walks items by id whatever order they arrive in', () => {
    const items = [{ _id: 'b' }, { _id: 'a' }];
    expect(nextAfter(items, null)?._id).toBe('a');
    expect(nextAfter(items, 'a')?._id).toBe('b');
    expect(nextAfter(items, 'b')).toBeUndefined();
  });
});

describe('the Sanity backfills', () => {
  it('imports every photo, collection and post, and repeating them adds nothing', async () => {
    const { payload, docs, contexts } = fakePayload();
    for (let run = 0; run < 2; run++) {
      await runAll(sanityPhotos, payload);
      await runAll(sanityContent, payload);
    }
    expect(docs.media!.map(({ sanityId }) => sanityId)).toEqual(['p1', 'p2']);
    expect(docs.collections!.map(({ slug }) => slug)).toEqual(['city', 'coast']);
    expect(docs.collections![1]).toMatchObject({
      createdAt: '2023-01-02T00:00:00Z',
      _status: 'published',
      photos: [
        { photo: 2, title: 'Pier' },
        { photo: 1, title: null },
      ],
    });
    expect(docs.posts).toHaveLength(1);
    // A shared req.context makes later uploads skip Blob storage without an error.
    expect(new Set(contexts).size).toBe(contexts.length);
  });

  it('keeps a collection that was edited in Payload', async () => {
    const { payload, docs } = fakePayload();
    docs.collections!.push({ id: 9, sanityId: 'c1', title: 'Edited here' });
    await runAll(sanityPhotos, payload);
    await runAll(sanityContent, payload);
    expect(docs.collections!.find(({ sanityId }) => sanityId === 'c1')?.title).toBe('Edited here');
  });

  it('fails rather than create a collection with photos missing', async () => {
    const { payload, docs } = fakePayload();
    await expect(runAll(sanityContent, payload)).rejects.toThrow('has not been imported');
    expect(docs.collections).toEqual([]);
  });

  it('fails rather than publish a post that lost text in conversion', async () => {
    const { payload, docs } = fakePayload();
    await runAll(sanityPhotos, payload);
    const partial = portableTextToLexical([{ _type: 'block', children: [{ _type: 'span', text: 'Not the body' }] }]);
    vi.mocked(portableTextToLexical).mockReturnValueOnce(partial);
    await expect(runAll(sanityContent, payload)).rejects.toThrow('Post "Hello" lost text in conversion');
    expect(docs.posts).toEqual([]);
  });

  it('fails when a photo is missing at the end', async () => {
    const { payload } = fakePayload();
    await expect(sanityPhotos.verify!({ payload })).rejects.toThrow('2 of 2 media missing: p2, p1');
  });
});

describe('the site photos backfill', () => {
  it('fills every slot in order from a fixed commit, and repeating it uploads nothing', async () => {
    const { payload, docs, global } = fakePayload();
    await runAll(sitePhotos, payload);
    expect(global).toEqual({ portrait: 1, aboutPhotos: [2, 3, 4, 5], notFoundPhoto: 6 });
    expect(downloads.every((url) => /\/[0-9a-f]{40}\/public\/images\//.test(url))).toBe(true);
    await runAll(sitePhotos, payload);
    expect(docs.media).toHaveLength(6);
  });

  it('leaves a slot someone already filled', async () => {
    const { payload, global } = fakePayload();
    global.portrait = 42;
    await runAll(sitePhotos, payload);
    expect(global.portrait).toBe(42);
  });

  it('reuses a photo uploaded just before an interruption', async () => {
    const { payload, docs, global } = fakePayload();
    docs.media!.push({ id: 7, filename: 'site-portrait.png' });
    await runAll(sitePhotos, payload);
    expect(global.portrait).toBe(7);
  });
});
