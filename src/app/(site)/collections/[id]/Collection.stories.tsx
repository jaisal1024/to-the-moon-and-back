import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { withSitePage } from '../../../../../.storybook/decorators';
import { PHOTOS } from '../../../../../.storybook/fixtures';
import Collection, { type CollectionPhoto } from './Collection';

const shot = (photo: (typeof PHOTOS)[keyof typeof PHOTOS], title: string): CollectionPhoto => ({ ...photo, title });

// Landscapes and portraits in an order that exercises full-bleed, paired and three-up rows.
const PHOTO_SET: CollectionPhoto[] = [
  shot(PHOTOS.coast, 'Coastline from above'),
  shot(PHOTOS.arches, 'Stone arches'),
  shot(PHOTOS.palms, 'Palms against the sky'),
  shot(PHOTOS.surfer, 'Walking to the water'),
  shot(PHOTOS.construction, 'Underneath the construction'),
  shot(PHOTOS.coast, 'The same coast, later'),
  shot(PHOTOS.surfer, 'Last set of the day'),
  shot(PHOTOS.palms, 'Boardwalk palms'),
];

const meta = {
  title: 'Pages/Collection',
  component: Collection,
  decorators: [withSitePage],
  parameters: { nextjs: { navigation: { pathname: '/collections/the-range-of-la' } } },
} satisfies Meta<typeof Collection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: 'The Range of LA',
    location: 'Los Angeles',
    date: '2024-02-01',
    description: 'A week between the hills and the water, from first light to the last set of the day.',
    photos: PHOTO_SET,
    next: {
      number: '02',
      title: 'Qasr al-Hosn',
      href: '/collections/qasr-al-hosn',
      location: 'Abu Dhabi, UAE',
      date: '2019-04-01',
      cover: PHOTOS.arches.src,
    },
  },
};

/** A portrait first photo becomes a lead plate in the meta row instead of a full-bleed opener. */
export const PortraitLead: Story = {
  args: { title: 'Under the Palms', location: 'Venice Beach', photos: [PHOTO_SET[2], ...PHOTO_SET.slice(0, 2)] },
};

/** Long descriptions step down to a reading size. */
export const LongDescription: Story = {
  args: {
    title: 'Qasr al-Hosn',
    description:
      'Qasr al-Hosn is the oldest stone building in the city, a watchtower that became a fort and then a palace. These photographs were made over a single afternoon as the light moved across its white walls, and they are less about the building than about how quiet it is in the middle of everything that has grown up around it.',
    photos: PHOTO_SET.slice(0, 3),
  },
};

export const SinglePhoto: Story = { args: { title: 'One Frame', photos: PHOTO_SET.slice(0, 1) } };
