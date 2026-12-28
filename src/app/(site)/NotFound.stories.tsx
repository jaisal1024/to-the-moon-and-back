import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { PHOTOS } from '../../../.storybook/fixtures';
import NotFoundView from './NotFoundView';

// NotFoundView renders its own SitePage, so it takes no decorator.
const meta = {
  title: 'Pages/NotFound',
  component: NotFoundView,
  parameters: { nextjs: { navigation: { pathname: '/nope' } } },
} satisfies Meta<typeof NotFoundView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { photo: { ...PHOTOS.construction, alt: 'Underneath the construction' } } };

export const NoPhoto: Story = { args: { photo: null } };
