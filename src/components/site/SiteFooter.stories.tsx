import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { withSite } from '../../../.storybook/decorators';
import SiteFooter from './SiteFooter';

const meta = {
  title: 'Shell/SiteFooter',
  component: SiteFooter,
  decorators: [withSite],
} satisfies Meta<typeof SiteFooter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
