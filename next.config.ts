import type { NextConfig } from 'next';

/** Where the site will live. Vercel names the address itself; anywhere else sets SITE_URL. */
const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL: vercel } = process.env;
const site = SITE_URL || (vercel ? `https://${vercel}` : 'https://sahilxkhadka.github.io/rankfile');

/** Every page is built ahead as a plain file, so any static host will do. BASE_PATH is the folder it is served from, if any. */
const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: process.env.BASE_PATH || undefined,
  env: {
    BASE_PATH: process.env.BASE_PATH ?? '',
    SITE_URL: site.replace(/\/$/, ''),
  },
  // Pictures come straight from GitHub at the size they are shown, so a host has nothing to resize and nothing to charge for.
  images: { unoptimized: true },
  // `npm run typecheck` does this, and CI runs it first.
  typescript: { ignoreBuildErrors: true },
};
export default config;
