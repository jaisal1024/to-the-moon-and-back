import type { Payload, RequiredDataFromCollectionSlug } from 'payload';

import { bulkContext, uploadFromUrl } from '../upload';
import { lexicalToPlainText, portableTextToLexical, portableTextToPlainText } from './portableTextToLexical';
import type { SanityCollection, SanityContent, SanityPhoto, SanityPost } from './source';

type Imported = 'media' | 'collections' | 'posts';

async function findId(payload: Payload, collection: Imported, sanityId: string): Promise<number | null> {
  const { docs } = await payload.find({
    collection,
    where: { sanityId: { equals: sanityId } },
    limit: 1,
    depth: 0,
    draft: true,
  });
  return docs[0]?.id ?? null;
}

/** Copies a photo into Media, once. */
export async function importPhoto(payload: Payload, photo: SanityPhoto): Promise<void> {
  if (await findId(payload, 'media', photo._id)) return;
  await uploadFromUrl(payload, {
    url: photo.url,
    filename: photo.originalFilename,
    alt: photo.alt,
    sanityId: photo._id,
  });
}

type SaveOptions = {
  /** Replace a document that was imported before. Off, an existing one keeps its Payload edits. */
  overwrite: boolean;
};

async function save<T extends 'collections' | 'posts'>(
  payload: Payload,
  collection: T,
  sanityId: string,
  data: () => Promise<RequiredDataFromCollectionSlug<T>>,
  { overwrite }: SaveOptions,
): Promise<'created' | 'updated' | 'kept'> {
  const id = await findId(payload, collection, sanityId);
  if (id && !overwrite) return 'kept';
  // Payload's create/update overloads cannot narrow a generic slug, so widen to
  // the plain options type; `data` is already checked against the slug above.
  const local = payload as unknown as {
    create: (args: object) => Promise<unknown>;
    update: (args: object) => Promise<unknown>;
  };
  if (id) {
    await local.update({ collection, id, data: await data(), context: bulkContext() });
    return 'updated';
  }
  await local.create({ collection, data: { ...(await data()), sanityId }, context: bulkContext() });
  return 'created';
}

export function importCollection(payload: Payload, collection: SanityCollection, options: SaveOptions) {
  return save(
    payload,
    'collections',
    collection._id,
    async () => {
      const photos = [];
      for (const { title, asset } of collection.photos ?? []) {
        if (!asset) continue;
        const photo = await findId(payload, 'media', asset._id);
        if (!photo) throw new Error(`Collection "${collection.title}": photo ${asset._id} has not been imported`);
        photos.push({ photo, title: title ?? null });
      }
      return {
        title: collection.title ?? collection.slug ?? 'Untitled',
        slug: collection.slug,
        description: collection.description ?? null,
        date: collection.date ?? null,
        location: collection.location ?? null,
        photos,
        // The homepage orders by creation time, so keep Sanity's.
        createdAt: collection._createdAt,
        _status: 'published',
      };
    },
    options,
  );
}

/** Converts a post body, refusing one whose text would change. */
export function convertBody({ title, body = [] }: SanityPost) {
  const lexical = portableTextToLexical(body);
  if (lexicalToPlainText(lexical) !== portableTextToPlainText(body)) {
    throw new Error(`Post "${title}" lost text in conversion`);
  }
  return lexical;
}

export function importPost(payload: Payload, post: SanityPost, options: SaveOptions) {
  return save(
    payload,
    'posts',
    post._id,
    async () => ({
      title: post.title ?? post.slug ?? 'Untitled',
      slug: post.slug,
      publishedAt: post.publishedAt ?? post._createdAt,
      body: convertBody(post),
      createdAt: post._createdAt,
      _status: 'published',
    }),
    options,
  );
}

/** Throws unless every one of these Sanity ids has a Payload document. */
export async function verifyImported(payload: Payload, collection: Imported, sanityIds: string[]): Promise<void> {
  const { docs } = await payload.find({
    collection,
    where: { sanityId: { in: sanityIds } },
    pagination: false,
    depth: 0,
    draft: true,
  });
  const found = new Set(docs.map(({ sanityId }) => sanityId));
  const missing = sanityIds.filter((id) => !found.has(id));
  if (missing.length) {
    throw new Error(`${missing.length} of ${sanityIds.length} ${collection} missing: ${missing.join(', ')}`);
  }
}

/** Throws unless collections and posts all arrived. */
export async function verifyContent(payload: Payload, { collections, posts }: SanityContent): Promise<void> {
  const ids = (docs: { _id: string }[]) => docs.map(({ _id }) => _id);
  await verifyImported(payload, 'collections', ids(collections));
  await verifyImported(payload, 'posts', ids(posts));
}
