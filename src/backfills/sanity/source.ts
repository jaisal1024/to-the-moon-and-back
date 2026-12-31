import type { PortableTextNode } from './portableTextToLexical';

type SanityAsset = { _id: string; url: string; originalFilename?: string };
export type SanityCollection = {
  _id: string;
  _createdAt: string;
  title?: string;
  slug?: string;
  description?: string;
  date?: string;
  location?: string;
  photos?: { title?: string; asset?: SanityAsset | null }[];
};
export type SanityPost = {
  _id: string;
  _createdAt: string;
  title?: string;
  slug?: string;
  publishedAt?: string;
  body?: PortableTextNode[];
};
export type SanityContent = { collections: SanityCollection[]; posts: SanityPost[] };
export type SanitySource = { dataset: string; token?: string };

// Public: it is in every Sanity image URL. Fixed here rather than read from the environment
// because the backfills outlive the site's NEXT_PUBLIC_SANITY_* variables.
const PROJECT_ID = '6qd0txmw';
const API_VERSION = '2023-01-01';

// Published documents only; Sanity drafts live under `drafts.*` ids.
const PUBLISHED = '!(_id in path("drafts.**"))';
const CONTENT_QUERY = `{
  "collections": *[_type == "collections" && ${PUBLISHED}] | order(_createdAt asc) {
    _id, _createdAt, title, "slug": slug.current, description, date, location,
    photos[] { title, "asset": photo.asset->{ _id, url, originalFilename } }
  },
  "posts": *[_type == "blogPost" && ${PUBLISHED}] | order(_createdAt asc) {
    _id, _createdAt, title, "slug": slug.current, publishedAt, body
  }
}`;

/** Everything published on the site, from Sanity's HTTP API. Public datasets need no token. */
export async function fetchSanityContent({ dataset, token }: SanitySource): Promise<SanityContent> {
  const url = new URL(`https://${PROJECT_ID}.api.sanity.io/v${API_VERSION}/data/query/${dataset}`);
  url.searchParams.set('query', CONTENT_QUERY);
  const res = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`Sanity query failed (${res.status}): ${await res.text()}`);
  return ((await res.json()) as { result: SanityContent }).result;
}

export type SanityPhoto = SanityAsset & { alt: string };

/** Each photo the collections use, once, with alt text from its first use. */
export function photosIn(collections: SanityCollection[]): SanityPhoto[] {
  const photos = new Map<string, SanityPhoto>();
  for (const { title, photos: shots } of collections) {
    for (const { title: shotTitle, asset } of shots ?? []) {
      if (!asset || photos.has(asset._id)) continue;
      photos.set(asset._id, { ...asset, alt: shotTitle || title || asset.originalFilename || 'Photo' });
    }
  }
  return [...photos.values()];
}
