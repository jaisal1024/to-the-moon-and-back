import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { withSitePage } from '../../../../.storybook/decorators';
import { PHOTOS, SITE_PHOTOS } from '../../../../.storybook/fixtures';
import About from './About';

const meta = {
  title: 'Pages/About',
  component: About,
  decorators: [withSitePage],
  parameters: { nextjs: { navigation: { pathname: '/about' } } },
} satisfies Meta<typeof About>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    portrait: SITE_PHOTOS.portrait,
    photos: SITE_PHOTOS.about,
    collections: [
      { title: 'The Range of LA', href: '/collections/the-range-of-la', photo: PHOTOS.coast },
      { title: 'Qasr al-Hosn', href: '/collections/qasr-al-hosn', photo: PHOTOS.arches },
      { title: 'Under the Palms', href: '/collections/under-the-palms' },
    ],
  },
};

export const NoCollections: Story = {
  args: { collections: [], portrait: SITE_PHOTOS.portrait, photos: SITE_PHOTOS.about },
};

/** Before anyone has filled the "Site photos" global. */
export const NoPhotos: Story = { args: { collections: [], portrait: null, photos: [] } };
