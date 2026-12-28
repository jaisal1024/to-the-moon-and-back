import type { CSSProperties } from 'react';

export type PhotoSource = {
  src: string;
  srcSet?: string;
  /** Tiny inline preview shown until the photo loads. */
  blurDataURL?: string;
};

type PhotoProps = {
  photo: PhotoSource;
  alt: string;
  /** How wide the photo is displayed, so the browser can pick a file from `srcSet`. */
  sizes: string;
  className?: string;
  /**
   * For the first screen's photo only: loads at once, ahead of everything else. React also
   * preloads it, so never set this in not-found.tsx: Next renders that with every page.
   */
  priority?: boolean;
};

const FILL: CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  // Hides the alt text while the photo loads.
  color: 'transparent',
};

// The preview is about 16px wide, so it goes through an SVG blur that hides its pixels.
function blurBackground(blurDataURL: string): CSSProperties {
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg'><filter id='b' color-interpolation-filters='sRGB'>` +
    `<feGaussianBlur stdDeviation='20'/><feComponentTransfer><feFuncA type='discrete' tableValues='1 1'/></feComponentTransfer>` +
    `</filter><image width='100%' height='100%' preserveAspectRatio='xMidYMid slice' filter='url(#b)' href='${blurDataURL}'/></svg>`;
  return {
    backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
    backgroundSize: 'cover',
    backgroundPosition: '50% 50%',
    backgroundRepeat: 'no-repeat',
  };
}

/**
 * A photograph that fills its positioned parent; the parent's CSS sets `object-fit`.
 *
 * A plain `<img>` rather than next/image: every width already exists as a file, and
 * Vercel's image optimizer is metered per view (docs/plans/payload-image-delivery.md).
 */
export default function Photo({ photo, alt, sizes, className, priority = false }: PhotoProps) {
  const { src, srcSet, blurDataURL } = photo;

  return (
    // `loading`, `sizes` and `srcSet` come before `src`: React sets attributes in order, and
    // Safari starts downloading as soon as `src` is set.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      sizes={sizes}
      srcSet={srcSet}
      src={src}
      alt={alt}
      className={className}
      style={blurDataURL ? { ...FILL, ...blurBackground(blurDataURL) } : FILL}
    />
  );
}
