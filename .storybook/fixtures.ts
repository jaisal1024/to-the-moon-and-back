// Generated stand-ins for photographs, so Storybook never depends on the CMS or the network.
const photo = (width: number, height: number, sky: string, ground: string) => {
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${width} ${height}'>` +
    `<linearGradient id='g' x2='0' y2='1'><stop stop-color='${sky}'/><stop offset='1' stop-color='${ground}'/></linearGradient>` +
    `<rect width='100%' height='100%' fill='url(#g)'/></svg>`;
  return { src: `data:image/svg+xml,${encodeURIComponent(svg)}`, width, height };
};

export const PHOTOS = {
  coast: photo(1400, 788, '#5b8fb9', '#f2a65a'),
  surfer: photo(1400, 820, '#cfc4c0', '#7a4b3a'),
  arches: photo(1000, 1761, '#1f7a99', '#d9cbb0'),
  palms: photo(1000, 1777, '#c9cfe0', '#2f3a35'),
  construction: photo(1400, 2100, '#c2a36b', '#8a7448'),
};

export const SITE_PHOTOS = {
  portrait: { ...PHOTOS.palms, alt: 'Portrait' },
  about: [PHOTOS.surfer, PHOTOS.arches, PHOTOS.coast, PHOTOS.palms].map((p) => ({ ...p, alt: '' })),
};

export const ratio = (photo: { width: number; height: number }) => photo.width / photo.height;
