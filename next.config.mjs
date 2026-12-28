import bundleAnalyzer from '@next/bundle-analyzer';
import { withPayload } from '@payloadcms/next/withPayload';

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Photos are resized once, at upload (docs/plans/payload-image-delivery.md). This keeps any
  // next/image added later off Vercel's metered optimizer.
  images: { unoptimized: true },
  reactStrictMode: true,
  reactCompiler: true,
  experimental: {
    // Two root layouts, (site) and (payload), need a routing-level 404.
    globalNotFound: true,
  },
  modularizeImports: {
    '@mui/icons-material': {
      transform: '@mui/icons-material/{{member}}',
    },
    'lodash': {
      transform: 'lodash/{{member}}',
    },
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production' ? { exclude: ['error', 'warn', 'log'] } : false,
  },
};

export default withPayload(withBundleAnalyzer(nextConfig), { devBundleServerPackages: false });
