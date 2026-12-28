import type { PhotoSource } from 'src/components/site/Photo';
import type { Media } from 'src/payload-types';

import { getCms } from './client';
import { mediaImage } from './media';

export type SitePhoto = PhotoSource & { alt: string };

export type SitePhotos = {
  portrait: SitePhoto | null;
  /** The about page grid, in order. */
  about: SitePhoto[];
  notFound: SitePhoto | null;
};

function toSitePhoto(media: Media | number | null | undefined): SitePhoto | null {
  const image = mediaImage(media);
  return image && { src: image.src, srcSet: image.srcSet, blurDataURL: image.blurDataURL, alt: image.alt };
}

/** The photos on the site's own pages, from the "Site photos" global. Empty slots are null or left out. */
export async function getSitePhotos(): Promise<SitePhotos> {
  const cms = await getCms();
  const { portrait, aboutPhotos, notFoundPhoto } = await cms.findGlobal({
    slug: 'site-photos',
    depth: 1,
    overrideAccess: false,
  });
  return {
    portrait: toSitePhoto(portrait),
    about: (aboutPhotos ?? []).map(toSitePhoto).filter((photo) => photo !== null),
    notFound: toSitePhoto(notFoundPhoto),
  };
}
