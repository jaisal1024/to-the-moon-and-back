import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import Image from 'next/image';

import { withSite } from '../../../.storybook/decorators';
import { PHOTOS } from '../../../.storybook/fixtures';
import shell from './site.module.css';
import TopBar from './TopBar';

const meta = {
  title: 'Shell/TopBar',
  component: TopBar,
  decorators: [withSite],
  parameters: { nextjs: { navigation: { pathname: '/' } } },
} satisfies Meta<typeof TopBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** On paper, with Collections as the current section. */
export const OnPaper: Story = {};

export const BlogCurrent: Story = {
  parameters: { nextjs: { navigation: { pathname: '/blog/a-post' } } },
};

/** The bar uses a difference blend, so it must stay legible over black. */
export const OnNight: Story = {
  decorators: [
    (Story) => (
      <div className={shell.night} style={{ minHeight: '100vh' }}>
        <Story />
      </div>
    ),
  ],
};

/** ...and over a photograph. Scroll down past half a screen to see it slide away. */
export const OverPhoto: Story = {
  decorators: [
    (Story) => (
      <div style={{ minHeight: '220vh' }}>
        <div className={shell.frame} style={{ height: '100vh' }}>
          <div className={shell.inner}>
            <Image src={PHOTOS.surfer.src} alt="Surfer walking to the water" fill sizes="100vw" />
          </div>
        </div>
        <Story />
      </div>
    ),
  ],
};
