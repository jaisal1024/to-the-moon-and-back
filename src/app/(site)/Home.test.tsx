import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import Home, { HomeCollection } from './Home';

const COLLECTIONS: HomeCollection[] = [
  {
    title: 'The Range of LA',
    href: '/collections/the-range-of-la',
    location: 'Los Angeles',
    date: 'February 2024',
    count: 8,
    cover: { src: '/cover-la.jpg', alt: 'Hollywood hills view at sunset', ratio: 16 / 9 },
    hero: { src: '/hero-la.jpg', alt: 'Palm trees backdrop of the beach', ratio: 16 / 9 },
  },
  {
    title: 'Qasr al-Hosn',
    href: '/collections/qasr-al-hosn',
    location: 'Abu Dhabi, UAE',
    date: 'April 2019',
    description: 'Qasr al-Hosn is a historical landmark.',
    count: 1,
    cover: { src: '/cover-qasr.jpg', alt: 'Two palms and a white building', ratio: 0.7 },
  },
];

test('renders the heading without a list when there are no collections', () => {
  render(<Home collections={[]} />);

  expect(screen.getByTestId('collections-heading')).toHaveTextContent("Jaisal's Collections");
  expect(screen.queryByRole('navigation', { name: 'Collections' })).not.toBeInTheDocument();
  expect(screen.queryAllByRole('link')).toHaveLength(0);
});

test('lists every collection in order with its caption and description', () => {
  render(<Home collections={COLLECTIONS} />);

  const index = screen.getByRole('navigation', { name: 'Collections' });
  const rows = Array.from(index.querySelectorAll('a'));
  expect(rows.map((a) => a.getAttribute('href'))).toEqual([
    '/collections/the-range-of-la',
    '/collections/qasr-al-hosn',
  ]);
  expect(rows[0]).toHaveTextContent('01The Range of LA');

  expect(screen.getByText('8 photos')).toBeInTheDocument();
  expect(screen.getByText('1 photo')).toBeInTheDocument();
  expect(screen.getByText('April 2019')).toBeInTheDocument();
  expect(screen.getByText('Qasr al-Hosn is a historical landmark.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Qasr al-Hosn' })).toHaveAttribute('href', '/collections/qasr-al-hosn');
});

test('the hero shows the newest collection with a hero photo', () => {
  render(<Home collections={COLLECTIONS} />);

  expect(screen.getAllByText('Los Angeles')[0]).toBeInTheDocument();
  expect(screen.getByAltText('Palm trees backdrop of the beach')).toBeInTheDocument();
  expect(screen.getAllByText('February 2024').length).toBeGreaterThan(1);
});

const TWO_HEROES: HomeCollection[] = [
  COLLECTIONS[0],
  { ...COLLECTIONS[1], hero: { src: '/hero-qasr.jpg', alt: 'White fort walls', ratio: 0.7 } },
];

// One full rotation step: the 2600 ms interval plus the 300 ms fade. Advancing by exactly one step keeps
// each assertion honest; with two slides, two steps would land back on the first slide anyway.
const STEP = 2600 + 300;
const FIRST = 'Palm trees backdrop of the beach';
const SECOND = 'White fort walls';
const frameLink = () => screen.getByAltText(FIRST).closest('a')!;
// The hero lines that fade out mid-swap (title, location, date). The fade is a CSS-module class named "out".
const fadedLines = () =>
  Array.from(document.querySelectorAll('section p > *')).filter((el) => /(^|[\s_])out(_|\s|$)/.test(el.className));

// A matchMedia that reports reduced motion. Defining matchMedia also lets the index's scroll-layout effect
// run, so give it the ResizeObserver jsdom lacks.
function reduceMotion() {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query.includes('reduce'),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  );
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test('the hero moves on to the next collection on its own', () => {
  vi.useFakeTimers();
  render(<Home collections={TWO_HEROES} />);

  expect(screen.getByAltText(FIRST)).toBeInTheDocument();
  act(() => vi.advanceTimersByTime(STEP));
  expect(screen.getByAltText(SECOND)).toBeInTheDocument();
});

test('the hero holds its collection while a link in it has focus', () => {
  vi.useFakeTimers();
  render(<Home collections={TWO_HEROES} />);

  act(() => frameLink().focus());
  act(() => vi.advanceTimersByTime(STEP));
  expect(screen.getByAltText(FIRST)).toBeInTheDocument();

  act(() => frameLink().blur());
  act(() => vi.advanceTimersByTime(STEP));
  expect(screen.getByAltText(SECOND)).toBeInTheDocument();
});

test('the hero holds its collection while the pointer is over a link in it', () => {
  vi.useFakeTimers();
  render(<Home collections={TWO_HEROES} />);

  fireEvent.pointerEnter(frameLink());
  act(() => vi.advanceTimersByTime(STEP));
  expect(screen.getByAltText(FIRST)).toBeInTheDocument();

  fireEvent.pointerLeave(frameLink());
  act(() => vi.advanceTimersByTime(STEP));
  expect(screen.getByAltText(SECOND)).toBeInTheDocument();
});

test('focus that lands during the fade keeps the same collection', () => {
  vi.useFakeTimers();
  render(<Home collections={TWO_HEROES} />);

  act(() => vi.advanceTimersByTime(2600 + 100));
  act(() => frameLink().focus());
  act(() => vi.advanceTimersByTime(200));
  expect(screen.getByAltText(FIRST)).toBeInTheDocument();
  expect(fadedLines()).toHaveLength(0);
});

test('the Pause control stops the hero and Play starts it again', () => {
  vi.useFakeTimers();
  render(<Home collections={TWO_HEROES} />);

  fireEvent.click(screen.getByRole('button', { name: 'Pause the collection slideshow' }));
  act(() => vi.advanceTimersByTime(STEP));
  expect(screen.getByAltText(FIRST)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Play the collection slideshow' }));
  act(() => vi.advanceTimersByTime(STEP));
  expect(screen.getByAltText(SECOND)).toBeInTheDocument();
});

test('pressing Pause during the fade leaves the title, location and date visible', () => {
  vi.useFakeTimers();
  render(<Home collections={TWO_HEROES} />);

  act(() => vi.advanceTimersByTime(2600 + 100));
  expect(fadedLines().length).toBeGreaterThan(0);
  fireEvent.click(screen.getByRole('button', { name: 'Pause the collection slideshow' }));
  act(() => vi.advanceTimersByTime(10000));
  expect(fadedLines()).toHaveLength(0);
});

test('the hero stays still and offers no Pause control under reduced motion', () => {
  vi.useFakeTimers();
  reduceMotion();
  render(<Home collections={TWO_HEROES} />);

  act(() => vi.advanceTimersByTime(STEP));
  expect(screen.getByAltText(FIRST)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /slideshow/ })).not.toBeInTheDocument();
});

test('the hero offers no Pause control when it does not rotate', () => {
  render(<Home collections={COLLECTIONS} />);

  expect(screen.queryByRole('button', { name: /slideshow/ })).not.toBeInTheDocument();
});
