import type { NextConfig } from 'next';

/** Every page is built ahead as a plain file, so any static host will do. SITE_URL is the address people should land on, and BASE_PATH the folder it is served from, if any. */
const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: process.env.BASE_PATH || undefined,
  env: {
    BASE_PATH: process.env.BASE_PATH ?? '',
    SITE_URL: (process.env.SITE_URL || 'https://rankfile.wanderpx.com').replace(/\/$/, ''),
  },
  // Pictures come straight from GitHub at the size they are shown, so a host has nothing to resize and nothing to charge for.
  images: { unoptimized: true },
  // `npm run typecheck` does this, and CI runs it first.
  typescript: { ignoreBuildErrors: true },
};
export default config;
