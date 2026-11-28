import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import NotFound from './not-found';

// NotFound renders its own SitePage, so it takes no decorator.
const meta = {
  title: 'Pages/NotFound',
  component: NotFound,
  parameters: { nextjs: { navigation: { pathname: '/nope' } } },
} satisfies Meta<typeof NotFound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
