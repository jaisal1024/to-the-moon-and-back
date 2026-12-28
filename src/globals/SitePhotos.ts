import { revalidatePath } from 'next/cache';
import type { GlobalAfterChangeHook, GlobalConfig } from 'payload';
import { safeSync } from 'src/utils/safePromise';

// The 404 page renders with every route, so refresh the whole site rather than one path.
const revalidateSite: GlobalAfterChangeHook = ({ context, doc, req }) => {
  if (context.skipRevalidate === true) return doc;
  const [err] = safeSync(() => revalidatePath('/', 'layout'));
  if (err) req.payload.logger.warn({ err }, 'Skipped revalidating the site after a site photo change');
  return doc;
};

/** The photos that belong to the site's own pages rather than to a collection. */
export const SitePhotos: GlobalConfig = {
  slug: 'site-photos',
  label: 'Site photos',
  access: { read: () => true },
  fields: [
    {
      name: 'portrait',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Top of the about page.' },
    },
    {
      name: 'aboutPhotos',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      maxRows: 4,
      admin: { description: 'The about page grid, in order: wide, narrow, wide, narrow.' },
    },
    {
      name: 'notFoundPhoto',
      label: '404 photo',
      type: 'upload',
      relationTo: 'media',
    },
  ],
  hooks: { afterChange: [revalidateSite] },
};
