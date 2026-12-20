import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { withSitePage } from '../../../../.storybook/decorators';
import BlogIndex, { type BlogIndexPost } from './BlogIndex';

const POSTS: BlogIndexPost[] = [
  {
    title: 'Making git hooks work from worktrees',
    href: '/blog/hooks',
    date: 'April 25, 2025',
    dateTime: '2025-04-25',
  },
  { title: 'Notes on shooting at dusk', href: '/blog/dusk', date: 'January 9, 2025', dateTime: '2025-01-09' },
  {
    title: 'A much longer post title that has to wrap onto a second line at most widths',
    href: '/blog/long',
    date: 'November 30, 2024',
    dateTime: '2024-11-30',
  },
  { title: 'An unpublished draft', href: '/blog/draft' },
];

const meta = {
  title: 'Pages/BlogIndex',
  component: BlogIndex,
  decorators: [withSitePage],
  parameters: { nextjs: { navigation: { pathname: '/blog' } } },
} satisfies Meta<typeof BlogIndex>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { posts: POSTS } };

export const Empty: Story = { args: { posts: [] } };
