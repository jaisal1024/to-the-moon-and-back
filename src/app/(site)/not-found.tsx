import { Metadata } from 'next';
import { getSitePhotos } from 'src/cms/sitePhotos';
import { safePromise } from 'src/utils/safePromise';

import NotFoundView from './NotFoundView';

export const metadata: Metadata = {
  title: 'Jaisal Friedman - 404',
};

// Next renders this with every page, so a CMS failure only drops the photo.
export default async function NotFound() {
  const [err, photos] = await safePromise(getSitePhotos());
  if (err) console.error('Failed to load the 404 photo', err);
  return <NotFoundView photo={photos?.notFound ?? null} />;
}
