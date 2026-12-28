import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';

import Photo from './Photo';

const photo = { src: '/w1280.webp', srcSet: '/w400.webp 400w, /w1280.webp 1280w' };

test('serves the stored files directly and loads lazily by default', () => {
  render(<Photo photo={photo} alt="Dunes" sizes="50vw" />);

  const img = screen.getByAltText('Dunes');
  expect(img).toHaveAttribute('src', '/w1280.webp');
  expect(img).toHaveAttribute('srcset', photo.srcSet);
  expect(img).toHaveAttribute('sizes', '50vw');
  expect(img).toHaveAttribute('loading', 'lazy');
  expect(img).not.toHaveAttribute('fetchpriority');
});

test('draws the blur preview behind the photo, and nothing without one', () => {
  const blurDataURL = 'data:image/webp;base64,UklGRhIAAABXRUJQVlA4';
  render(
    <>
      <Photo photo={{ ...photo, blurDataURL }} alt="With preview" sizes="50vw" />
      <Photo photo={photo} alt="Without" sizes="50vw" />
    </>,
  );

  expect(decodeURIComponent(screen.getByAltText('With preview').style.backgroundImage)).toContain(blurDataURL);
  expect(screen.getByAltText('Without').style.backgroundImage).toBe('');
});

test('a priority photo loads eagerly and first', () => {
  render(<Photo photo={photo} alt="Dunes" sizes="50vw" priority />);

  const img = screen.getByAltText('Dunes');
  expect(img).toHaveAttribute('loading', 'eager');
  expect(img).toHaveAttribute('fetchpriority', 'high');
});
