import type { NextConfig } from 'next';

/** Every page is built ahead as a plain file, so any static host will do. BASE_PATH is the folder it is served from, if any. */
const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: process.env.BASE_PATH || undefined,
  env: {
    BASE_PATH: process.env.BASE_PATH ?? '',
    SITE_URL: (process.env.SITE_URL || 'https://sahilxkhadka.github.io/wander-gitrank').replace(/\/$/, ''),
  },
  // `npm run typecheck` does this, and CI runs it first.
  typescript: { ignoreBuildErrors: true },
};
export default config;
