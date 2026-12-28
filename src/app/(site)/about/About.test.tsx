import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import About from './About';

test('renders the intro, statements and links', () => {
  render(<About collections={[]} portrait={null} photos={[]} />);

  expect(screen.getByTestId('about-heading')).toHaveTextContent("Hi, I'm Jaisal.");
  expect(screen.getByText('engineering manager')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Pull the lever' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Counsel Health' })).toHaveAttribute(
    'href',
    'https://www.counselhealth.com/',
  );
  expect(screen.getByRole('link', { name: 'my LinkedIn' })).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/jaisalfriedman/',
  );
  expect(screen.queryByText("Jaisal's Collections")).not.toBeInTheDocument();
});

test('says what to reach out about and what not to', () => {
  render(<About collections={[]} portrait={null} photos={[]} />);

  expect(screen.getByText('Reach out about')).toBeInTheDocument();
  for (const topic of ['advising', 'angel investing', 'open source contributing']) {
    expect(screen.getByText(topic)).toBeInTheDocument();
  }
  expect(screen.queryByText('new product launches')).not.toBeInTheDocument();
  expect(screen.getByText("Please don't reach out about")).toBeInTheDocument();
  for (const topic of ['recruiting', 'spam', 'NFTs']) {
    expect(screen.getByText(topic)).toBeInTheDocument();
  }
  expect(screen.getByText("I'm not open to new opportunities at the moment.")).toBeInTheDocument();
});

test('lists collections in order with links', () => {
  render(
    <About
      portrait={null}
      photos={[]}
      collections={[
        { title: 'Cuba', href: '/collections/cuba-a' },
        { title: 'Nica 1', href: '/collections/nica-1' },
      ]}
    />,
  );

  const links = screen.getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('/collections/'));
  expect(links.map((a) => a.getAttribute('href'))).toEqual(['/collections/cuba-a', '/collections/nica-1']);
  expect(screen.getByText('01')).toBeInTheDocument();
  expect(screen.getByText('Nica 1')).toBeInTheDocument();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test('the roles rotate on their own', () => {
  vi.useFakeTimers();
  render(<About collections={[]} portrait={null} photos={[]} />);

  expect(screen.getByText('engineering manager')).toBeInTheDocument();
  act(() => vi.advanceTimersByTime(2400 + 300));
  expect(screen.getByText('photographer')).toBeInTheDocument();
});

test('a pointer over the line holds the current role', () => {
  vi.useFakeTimers();
  render(<About collections={[]} portrait={null} photos={[]} />);
  const role = screen.getByText('engineering manager');

  fireEvent.pointerEnter(role.parentElement!);
  act(() => vi.advanceTimersByTime(8000));
  expect(screen.getByText('engineering manager')).toBeInTheDocument();

  fireEvent.pointerLeave(role.parentElement!);
  act(() => vi.advanceTimersByTime(2400 + 300));
  expect(screen.getByText('photographer')).toBeInTheDocument();
});

test('the roles stay put under reduced motion', () => {
  vi.useFakeTimers();
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query.includes('reduce'),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  );
  render(<About collections={[]} portrait={null} photos={[]} />);

  act(() => vi.advanceTimersByTime(10000));
  expect(screen.getByText('engineering manager')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /rotating words/ })).not.toBeInTheDocument();
});

test('the Pause control stops the rotating words and Play starts them again', () => {
  vi.useFakeTimers();
  render(<About collections={[]} portrait={null} photos={[]} />);

  fireEvent.click(screen.getByRole('button', { name: 'Pause the rotating words' }));
  act(() => vi.advanceTimersByTime(10000));
  expect(screen.getByText('engineering manager')).toBeInTheDocument();
  expect(screen.getByText('surf')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Play the rotating words' }));
  act(() => vi.advanceTimersByTime(2400 + 300));
  expect(screen.getByText('photographer')).toBeInTheDocument();
});

test('pressing Pause during a fade leaves the role visible', () => {
  vi.useFakeTimers();
  render(<About collections={[]} portrait={null} photos={[]} />);
  const role = screen.getByText('engineering manager');

  act(() => vi.advanceTimersByTime(2400 + 100));
  expect(role.className).toMatch(/(^|[\s_])out(_|\s|$)/);
  fireEvent.click(screen.getByRole('button', { name: 'Pause the rotating words' }));
  act(() => vi.advanceTimersByTime(10000));
  expect(role.className).not.toMatch(/(^|[\s_])out(_|\s|$)/);
});

test('shows the portrait and as many grid photos as the CMS has, in order', () => {
  const photo = (name: string) => ({ src: `/${name}.webp`, alt: name });
  render(<About collections={[]} portrait={photo('me')} photos={['a', 'b', 'c'].map(photo)} />);

  const names = [...document.querySelectorAll('img')].map((img) => img.alt);
  expect(names).toEqual(['me', 'a', 'b', 'c']);
});
