# Plan: serve Payload images without Vercel Image Optimization

## Why

The Hobby plan includes 300,000 Image Optimization cache reads per cycle. Every `next/image` request that goes through `/_next/image` counts as one, so usage grows with page views and cannot be tuned away with cache TTLs or fewer `deviceSizes`. In December 2026 the site reached 75% of the allowance. On Hobby, going over the limit does not bill: the optimizer starts refusing requests and images render broken until the cycle resets.

Today the photos come from Sanity's CDN, which resizes for free, so a custom `next/image` loader pointed at Sanity removes the problem. After the Payload migration the photos live in Vercel Blob, which only stores files. The current target architecture has Vercel's optimizer resize them on request, which brings the cost back.

This plan makes Payload produce every size the site needs at upload time, and has the site serve those files directly. Nothing goes through `/_next/image`.

## Approach

Resize once at upload, not on every view.

1. Payload generates a ladder of widths in WebP with sharp when an image is uploaded.
2. The site renders `<img srcSet sizes>` from the Media document's `sizes`, so the browser picks the width.
3. `next/image` optimization is turned off for the whole app, so a stray `<Image>` can never call the optimizer.

Files are served from Blob through Vercel's CDN. That counts toward Blob data transfer, not Image Optimization, and is plain bandwidth for a portfolio.

### Rejected alternatives

- **Custom `loaderFile` that rewrites Blob URLs to a size.** A loader receives only `src` and `width`. Payload's size filenames include the height, and `withoutEnlargement` skips sizes larger than the original, so the loader would have to guess URLs and could request files that do not exist. A per-image `loader` prop would work, but `next/image` is a client component and server components cannot pass it a function.
- **External image service** (Cloudflare Images, imgix, Bunny). Works, but adds a vendor and another free tier to watch.
- **Tuning the optimizer** (`minimumCacheTTL`, fewer sizes, one format). Lowers transformations and cache writes. Cache reads still scale with views.

## Changes

### 1. Media sizes (`src/collections/Media.ts`)

Replace `thumbnail` / `card` / `large` / `xl` with a seven-step width ladder that covers phone 1x through desktop 2x:

| Name    | Width | Used for                      |
| ------- | ----- | ----------------------------- |
| `w400`  | 400   | Admin thumbnail, small tiles  |
| `w640`  | 640   | Phones 1x                     |
| `w960`  | 960   | Phones 2x, half-width desktop |
| `w1280` | 1280  | Laptop 1x                     |
| `w1600` | 1600  | Large laptop 1x, tablet 2x    |
| `w1920` | 1920  | Desktop 1x, laptop 2x         |
| `w2560` | 2560  | Desktop 2x and the hero       |

Each size keeps `fit: 'inside'` and `withoutEnlargement: true`, and adds `formatOptions: { format: 'webp', options: { quality: 75 } }`.

The ladder and quality are chosen to match what Vercel's optimizer serves today, so the switch costs no load speed:

- **Quality 75** is the `next/image` default, so files come out the same size as the optimizer's output.
- **WebP** is what the optimizer serves now: Next only produces AVIF when `images.formats` asks for it, and this repo does not.
- **`w1600`** fills the gap between 1280 and 1920. Without it, a layout that needs about 1300px would download the 1920 file, roughly twice the pixels. With it, each step is at most 1.6× the one below (1.5× or less from 640 up), close to the spacing of Next's own `deviceSizes`.
- **No cold misses.** The optimizer resizes on the first request for each width and again after its cache expires. Pre-generated files are always ready, so first views load faster than today.

The original is kept untouched in Blob so the ladder can be regenerated later. Check the `formatOptions` shape against the installed Payload version before writing it.

AVIF is smaller but sharp encodes it several times slower, which makes uploads of large batches slow. Start with WebP and revisit if bandwidth matters.

### 2. Source helper (`src/cms/media.ts`)

Replace `mediaSource(media, size)` with `mediaImage(media)`, which returns:

```ts
type MediaImage = {
  src: string; // largest generated size, or the original as a fallback
  srcSet: string; // "url 640w, url 960w, ..." from every size with a URL
  width: number; // intrinsic dimensions of the original, for aspect ratio
  height: number;
  alt: string;
};
```

Skip sizes whose `url` is null (Payload stores skipped sizes as all-null fields). Order `srcSet` by width. Unit-test the null-size and unpopulated-relation cases, as `media.test.ts` already does for `mediaSource`.

### 3. Rendering (`src/components/site/Photo.tsx`)

Add one `Photo` component that renders a plain `<img>` with `src`, `srcSet`, `sizes`, `alt`, `width`, `height`, `loading="lazy"` and `decoding="async"`. Give it a `fill` mode that matches today's `next/image fill` CSS (absolute, `inset: 0`, `object-fit: cover`), so the layouts do not change.

For the first image on a page, replace `preload` with `loading="eager"` and `fetchPriority="high"`, plus `ReactDOM.preload(src, { as: 'image', imageSrcSet, imageSizes })` so the LCP image still starts early.

Swap every `next/image` use on the public pages (Home, About, Collection, not-found) to `Photo`. Every existing `sizes` string carries over unchanged. Disable `@next/next/no-img-element` for this one file, with a comment explaining why.

### 4. Config guardrail (`next.config.mjs`)

Set `images.unoptimized: true` and drop the Blob `remotePatterns` entry. Any `next/image` that is left over, in Storybook or added later, then serves its source file as-is instead of calling the optimizer.

### 5. Existing uploads

If this lands **before** the Sanity import runs on production, there is nothing to backfill: the import uploads every original through Payload, which generates the new ladder.

If it lands after, add `scripts/regenerate-media-sizes.ts` (commander, zod-validated env, `safePromise`, per the script conventions). It re-uploads each Media document's original through `payload.update` with `context: { skipRevalidate: true }`, then calls `revalidatePath` once at the end, then deletes the old size files from Blob.

## Where it lands

The cleanest option is one branch on top of the Payload stack (`jaisal/payload-site-collections` and above), merged before cutover, so production never serves Blob images through the optimizer. Size changes only need to touch `Media.ts` and its migration. The rendering change touches the site pages the stack already rewrites.

## Verification

- `pnpm run check` passes. Unit tests cover `mediaImage`.
- A Playwright check on `/`, `/about` and one collection asserts no `img` has a `src` or `srcset` containing `/_next/image`, and that every image loads (`naturalWidth > 0`).
- In devtools, a phone viewport downloads a `w640` or `w960` file and a 2x desktop viewport downloads `w1920` or `w2560`. A few photos compared against today's `/_next/image` responses at the same viewport come out at about the same byte size.
- LCP on the home page matches the Sanity-era site in a side-by-side Lighthouse run.
- A few days after cutover, Image Optimization usage on the Vercel usage page stays near zero, and Blob data transfer is within the Hobby allowance.

## Until then

Keep the Sanity site off the optimizer with a custom `loaderFile` that adds `w`, `q`, `auto=format` and `fit=max` to `cdn.sanity.io` URLs. That change is independent of this plan and goes away with the Sanity code at cutover.
