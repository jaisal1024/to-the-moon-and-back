import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { withSitePage } from '../../../.storybook/decorators';
import { PHOTOS, ratio } from '../../../.storybook/fixtures';
import Home, { type HomeCollection } from './Home';

const COLLECTIONS: HomeCollection[] = [
  {
    title: 'The Range of LA',
    href: '/collections/the-range-of-la',
    location: 'Los Angeles',
    date: 'February 2024',
    description: 'A week between the hills and the water, from first light to the last set of the day.',
    count: 8,
    cover: { src: PHOTOS.coast.src, alt: 'Coastline from above', ratio: ratio(PHOTOS.coast) },
    hero: { src: PHOTOS.surfer.src, alt: 'Surfer walking to the water', ratio: ratio(PHOTOS.surfer) },
  },
  {
    title: 'Qasr al-Hosn',
    href: '/collections/qasr-al-hosn',
    location: 'Abu Dhabi, UAE',
    date: 'April 2019',
    count: 1,
    cover: { src: PHOTOS.arches.src, alt: 'Stone arches', ratio: ratio(PHOTOS.arches) },
    hero: { src: PHOTOS.arches.src, alt: 'Stone arches', ratio: ratio(PHOTOS.arches) },
  },
  {
    title: 'Under the Palms',
    href: '/collections/under-the-palms',
    location: 'Venice Beach',
    date: 'June 2023',
    description: 'Palms, boardwalk and the long shadows of late afternoon.',
    count: 12,
    cover: { src: PHOTOS.palms.src, alt: 'Palm trees against the sky', ratio: ratio(PHOTOS.palms) },
  },
  {
    title: 'A Collection With a Much Longer Title Than the Others',
    href: '/collections/long-title',
    count: 3,
    cover: { src: PHOTOS.surfer.src, alt: 'Surfer walking to the water', ratio: ratio(PHOTOS.surfer) },
  },
];

const meta = {
  title: 'Pages/Home',
  component: Home,
  decorators: [withSitePage],
  parameters: { nextjs: { navigation: { pathname: '/' } } },
} satisfies Meta<typeof Home>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { collections: COLLECTIONS } };

export const SingleCollection: Story = { args: { collections: COLLECTIONS.slice(0, 1) } };

/** The CMS returned nothing: the heading stays, the index and covers go. */
export const Empty: Story = { args: { collections: [] } };
