import { Metadata } from 'next';
import { listCollections } from 'src/cms/collections';
import { mediaImage } from 'src/cms/media';
import { getSitePhotos } from 'src/cms/sitePhotos';
import SitePage from 'src/components/site/SitePage';

import About, { AboutCollection } from './About';

export const metadata: Metadata = {
  title: 'Jaisal Friedman - About',
  description: 'Learn more about me!',
};

export const revalidate = 600; // 10-minutes in seconds

// The collections index is a secondary part of this page, so a CMS failure hides it rather than failing the page.
async function getCollections(): Promise<AboutCollection[]> {
  try {
    return (await listCollections()).map((collection) => {
      const image = mediaImage(collection.photos?.[0]?.photo);
      return {
        title: collection.title,
        href: `/collections/${collection.slug}`,
        photo: image ? { src: image.src, srcSet: image.srcSet } : undefined,
      };
    });
  } catch (err) {
    console.error('Failed to load collections for the about page', err);
    return [];
  }
}

export default async function AboutPage() {
  // Not caught: if the CMS is down, ISR keeps serving the last good page with its photos.
  const [collections, { portrait, about }] = await Promise.all([getCollections(), getSitePhotos()]);

  return (
    <SitePage>
      <About collections={collections} portrait={portrait} photos={about} />
    </SitePage>
  );
}
