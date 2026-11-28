// Local photos used as story fixtures, so Storybook never depends on the CMS or the network.
export const PHOTOS = {
  coast: { src: '/images/about/coast.jpg', width: 1400, height: 788 },
  surfer: { src: '/images/about/surfer.jpg', width: 1400, height: 820 },
  arches: { src: '/images/about/arches.jpg', width: 1000, height: 1761 },
  palms: { src: '/images/about/palms.jpg', width: 1000, height: 1777 },
  construction: { src: '/images/site/not-found.jpg', width: 1400, height: 2100 },
} as const;

export const ratio = (photo: { width: number; height: number }) => photo.width / photo.height;
