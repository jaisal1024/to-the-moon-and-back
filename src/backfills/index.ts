import sanityPhotos from './20261229_000000_sanity_photos';
import sanityContent from './20261229_000100_sanity_content';
import sitePhotos from './20261229_000200_site_photos';
import type { Backfill } from './define';

/** Every backfill, oldest first. Add new ones at the end; never edit or reorder a shipped one. */
export const backfills: Backfill[] = [sanityPhotos, sanityContent, sitePhotos];
