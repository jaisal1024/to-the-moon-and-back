import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { withSitePage } from '../../../../../.storybook/decorators';
import type { RichBlock } from '../richText';
import Post from './Post';

const p = (text: string): RichBlock => ({ type: 'paragraph', spans: [{ text, marks: [] }] });

const BODY: RichBlock[] = [
  p(
    'A git worktree is a second checkout of the same repository. It shares history with the main checkout but has its own working directory, which means it starts without installed dependencies, without an env file and without generated code.',
  ),
  {
    type: 'paragraph',
    spans: [
      { text: 'Hooks that assume all three exist will fail there. The fix is to make each hook ', marks: [] },
      { text: 'bootstrap its own environment', marks: ['strong'] },
      { text: ' before it runs anything, as described in the ', marks: [] },
      { text: 'git worktree documentation', marks: [], href: 'https://git-scm.com/docs/git-worktree' },
      { text: '. Run ', marks: [] },
      { text: 'git worktree list', marks: ['code'] },
      { text: ' to see what you have.', marks: ['em'] },
    ],
  },
  { type: 'h2', spans: [{ text: 'What a hook needs', marks: [] }] },
  p('Three things have to be true before lint, type-check or tests can run from a fresh checkout.'),
  {
    type: 'list',
    ordered: true,
    items: [
      [{ text: 'The pinned Node version is active.', marks: [] }],
      [{ text: 'Dependencies are installed from the lockfile.', marks: [] }],
      [{ text: 'Generated types exist.', marks: [] }],
    ],
  },
  { type: 'h3', spans: [{ text: 'Finding the main checkout', marks: [] }] },
  p('The shared git directory lives in the main checkout, so its parent is the place to look for an env file.'),
  {
    type: 'code',
    language: 'sh',
    filename: 'scripts/hook-env.sh',
    code: '# Load the main checkout\'s env into this process only; nothing is written to disk.\nMAIN_CHECKOUT="$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")"\nif [ -f "$MAIN_CHECKOUT/.env" ]; then\n  set -a\n  . "$MAIN_CHECKOUT/.env"\n  set +a\nfi',
  },
  { type: 'h2', spans: [{ text: 'Keeping it fast', marks: [] }] },
  p(
    'Every step is idempotent. When the checkout is already set up, the whole bootstrap takes about a second, which is short enough that nobody reaches for the flag that skips it.',
  ),
  {
    type: 'list',
    ordered: false,
    items: [
      [{ text: 'A no-op install is cheap.', marks: [] }],
      [{ text: 'Code generation only runs when its output is missing.', marks: [] }],
    ],
  },
];

const meta = {
  title: 'Pages/Post',
  component: Post,
  decorators: [withSitePage],
  parameters: { nextjs: { navigation: { pathname: '/blog/hooks' } } },
} satisfies Meta<typeof Post>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { title: 'Making git hooks work from worktrees', date: 'April 25, 2025', dateTime: '2025-04-25', body: BODY },
};

/** A long title has to balance across lines without leaving the reading column's edge. */
export const LongTitle: Story = {
  args: {
    title: 'Everything I learned about colour management while printing a first photo book',
    date: 'January 9, 2025',
    dateTime: '2025-01-09',
    body: BODY.slice(0, 4),
  },
};

export const Undated: Story = { args: { title: 'An unpublished draft', body: BODY.slice(0, 2) } };
