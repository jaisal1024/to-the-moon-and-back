# Data Flow & Content Management

## Overview

Content is authored in the Payload admin at `/admin` and stored in Postgres, with photos in Vercel Blob. Pages read it in-process through Payload's Local API at build time (SSG) and serve it with ISR. There is no separate CMS service and no client-side data fetching.

---

## Content Model

Collections live in `src/collections/` and are registered in `src/payload.config.ts`. See [architecture.md](./architecture.md#content-model) for every field.

| Collection    | Holds                                                                                 |
| ------------- | ------------------------------------------------------------------------------------- |
| `collections` | Photography series: title, slug, description, month, location, and an array of photos |
| `posts`       | Blog posts: title, slug, publish date, and a Lexical rich text body with code blocks  |
| `media`       | Uploaded photos, with four generated sizes                                            |
| `users`       | Admin accounts                                                                        |

`collections` and `posts` have drafts. Their `access.read` rules let anonymous readers see published documents only.

---

## Reading Data

Pages never call Payload directly. They use the typed functions in `src/cms/`:

| Function                         | Used by                                                      |
| -------------------------------- | ------------------------------------------------------------ |
| `listCollections`                | `/`, `/about`, and the collection page's next-collection row |
| `getCollectionBySlug`            | `/collections/[id]` page and metadata                        |
| `listCollectionSlugs`            | `/collections/[id]` `generateStaticParams`                   |
| `listPosts`                      | `/blog`                                                      |
| `getPostBySlug`, `listPostSlugs` | `/blog/[slug]`                                               |
| `mediaImage`                     | Pages, to get a photo's `src`, `srcSet`, and dimensions      |

Each `page.tsx` maps the documents to the plain props its client component takes (`Home`, `About`, `Collection`, `BlogIndex`, `Post`), so the presentation knows nothing about the CMS.

Every function passes `overrideAccess: false`, so the public site runs with anonymous access rules even though the Local API could bypass them. Types come from the generated `src/payload-types.ts`.

---

## Rendering Lifecycle

### Build time

```
pnpm run build
  → payload migrate (when DATABASE_URL is set)
  → next build
      → /, /about            listCollections → Home, About
      → /collections/[id]    generateStaticParams → listCollectionSlugs
                             page → getCollectionBySlug, listCollections (next collection)
      → /blog, /blog/[slug]  listPosts, listPostSlugs, getPostBySlug → lexicalToRichBlocks → Post
```

### Runtime

Pages are served from the static cache and revalidate after **10 minutes** (`revalidate = 600`) as a safety net. Edits show up immediately through on-demand revalidation:

```
Edit in /admin → Payload afterChange/afterDelete hook → revalidatePath(...) → next request regenerates
```

- Collections revalidate the whole site layout, because a collection shows on the homepage, the about page, its own page, and other collections' "next" link.
- Posts revalidate `/blog` and `/blog/<slug>`.
- Publishing, unpublishing, deleting, and slug changes revalidate, including the old URL. So does saving a draft on top of a published document. Saving a draft of a never-published document does not.

`POST /api/revalidateRoute` with a `secret` header matching `REVALIDATE_SECRET` forces a path manually. `pnpm run revalidate <slug>` calls it for both production domains.

---

## Images

1. An upload to `media` is stored in Vercel Blob. Locally and in CI that is the Blob emulator container; with no Blob token at all, Payload falls back to `./media` on disk.
2. sharp generates seven WebP widths at quality 75: `w400`, `w640`, `w960`, `w1280`, `w1600`, `w1920`, and `w2560`, keeping the aspect ratio and never upscaling (a smaller original is converted at its own width). A `beforeChange` hook also stores a 16px WebP data URL in `blurDataUrl`; `mediaImage` returns it as `blurDataURL` and `Photo` shows it blurred until the photo loads. Media uploaded before the field existed has none and loads without a preview.
3. Pages call `mediaImage(media)` and pass its `src`, `srcSet`, and original dimensions as plain props. The `Photo` component (`src/components/site/Photo.tsx`) renders a plain `<img>`, and the browser picks a width. Nothing goes through Vercel's image optimizer; see [the plan](./plans/payload-image-delivery.md) for why.
4. The site's own photos (portrait, about page grid, 404) are slots in the "Site photos" global, read with `getSitePhotos()`. An empty slot leaves its photo out.

---

## Local Data

```
pnpm run dev-local
  → docker compose up postgres:18 + Vercel Blob emulator
  → payload migrate
  → seed (sample collections and a post, only into an empty database)
  → next dev on http://localhost:3333
```

For real content, run `SANITY_DATASET=production pnpm run migrate:sanity` against the local database. It copies the original Sanity content and can be re-run safely.
