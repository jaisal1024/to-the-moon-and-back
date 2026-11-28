import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { clsx } from 'clsx';
import Image from 'next/image';

import { withSite } from '../../../.storybook/decorators';
import { PHOTOS } from '../../../.storybook/fixtures';
import shell from './site.module.css';

const meta = {
  title: 'Design System/Foundations',
  decorators: [withSite],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const page = { padding: 'var(--pad)', display: 'grid', gap: 'calc(var(--pad) * 2)' } as const;

const COLOURS = [
  { token: '--paper', name: 'Darkroom Paper' },
  { token: '--ink', name: 'Mat Black' },
  { token: '--text', name: 'Text' },
  { token: '--accent', name: 'Cyanotype Blue' },
  { token: '--thread-2', name: 'Violet Thread' },
  { token: '--accent-2', name: 'Magenta Dusk' },
  { token: '--muted', name: 'Muted' },
  { token: '--rule', name: 'Rule' },
  { token: '--pill-bg', name: 'Pill ground' },
];

function Swatches() {
  return (
    <ul
      style={{
        listStyle: 'none',
        margin: 0,
        padding: 0,
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(9em, 1fr))',
        gap: 'var(--gap)',
      }}
    >
      {COLOURS.map(({ token, name }) => (
        <li key={token} className={shell.sm}>
          <div style={{ height: '5em', background: `var(${token})`, border: '1px solid var(--rule)' }} />
          <p style={{ margin: '0.5em 0 0' }}>{name}</p>
          <p className={shell.muted} style={{ margin: '0.2em 0 0' }}>
            {token}
          </p>
        </li>
      ))}
    </ul>
  );
}

/** Every colour token, on paper and inside a night section, where accent, muted, rule and pill ground re-point. */
export const Colours: Story = {
  render: () => (
    <div>
      <section style={page}>
        <Swatches />
      </section>
      <section className={shell.night} style={page}>
        <Swatches />
      </section>
    </div>
  ),
};

/** The four steps of the type scale. Display and headline are tight; the shell default is `--md`. */
export const TypeScale: Story = {
  render: () => (
    <section style={page}>
      <div>
        <span className={shell.pill}>--xl</span>
        <p className={shell.xl} style={{ margin: '0.15em 0 0' }}>
          To the Moon
        </p>
      </div>
      <div>
        <span className={shell.pill}>--lg</span>
        <p className={shell.lg} style={{ margin: '0.2em 0 0' }}>
          Photographs, set like a printed monograph
        </p>
      </div>
      <div>
        <span className={shell.pill}>--md</span>
        <p style={{ margin: '0.4em 0 0' }}>The default size of the site shell</p>
      </div>
      <div>
        <span className={shell.pill}>--sm</span>
        <p className={shell.sm} style={{ margin: '0.5em 0 0' }}>
          Navigation, pills, captions, counters and dates
        </p>
      </div>
    </section>
  ),
};

function PrimitiveRow() {
  return (
    <p style={{ margin: 0, display: 'flex', flexWrap: 'wrap', gap: '1.2em', alignItems: 'baseline' }}>
      <span className={shell.pill}>Pill</span>
      <a className={shell.link} href="#quiet">
        Quiet link
      </a>
      <a className={shell.u} href="#inline">
        Inline link
      </a>
      <span className={shell.muted}>Muted text</span>
    </p>
  );
}

/** Pill, the two link styles and muted text, on paper and in a night section. */
export const Primitives: Story = {
  render: () => (
    <div>
      <section style={page}>
        <PrimitiveRow />
      </section>
      <section className={shell.night} style={page}>
        <PrimitiveRow />
      </section>
    </div>
  ),
};

/** The signature component: every photograph sits in a black mat, inset by `--mat`. */
export const PhotoFrame: Story = {
  render: () => (
    <section style={{ ...page, gridTemplateColumns: '3fr 2fr', alignItems: 'start' }}>
      <div className={shell.frame} style={{ aspectRatio: '8 / 5' }}>
        <div className={shell.inner}>
          <Image src={PHOTOS.coast.src} alt="Coastline from above" fill sizes="60vw" />
        </div>
      </div>
      <div className={clsx(shell.frame)} style={{ aspectRatio: '4 / 5' }}>
        <div className={shell.inner}>
          <Image src={PHOTOS.arches.src} alt="Stone arches" fill sizes="40vw" />
        </div>
      </div>
    </section>
  ),
};
