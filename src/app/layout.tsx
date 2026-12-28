import '@fontsource-variable/mona-sans/index.css';
import '@fontsource-variable/overpass/index.css';
import '@/styles/index.css';
import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { Footer } from '@/features/shell/Footer';
import { Shell } from '@/features/shell/Shell';
import { SITE } from '@/lib/site';
import { HIDE_BROKEN } from '@/components/Face';
import { DRESS } from '@/lib/theme';
import { totals } from '@/server/atlas';

// Each look has its typeface. The Latin letters of the first one load with the page, and the second one's when someone
// switches. Other scripts come from the packages above, only where a page uses them.
const mona = localFont({
  src: '../../node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-wght-normal.woff2',
  weight: '200 900', variable: '--font-mona', display: 'swap', adjustFontFallback: false,
});
const overpass = localFont({
  src: '../../node_modules/@fontsource-variable/overpass/files/overpass-latin-wght-normal.woff2',
  weight: '100 900', variable: '--font-overpass', display: 'swap', adjustFontFallback: false, preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { template: '%s | Wander GitRank', default: 'Wander GitRank' },
  applicationName: 'Wander GitRank',
  manifest: `${process.env.BASE_PATH}/manifest.webmanifest`,
  appleWebApp: { capable: true, title: 'GitRank' },
};
export const viewport: Viewport = {
  width: 'device-width', initialScale: 1, viewportFit: 'cover', interactiveWidget: 'resizes-content',
  themeColor: [{ media: '(prefers-color-scheme: light)', color: '#ffffff' }, { media: '(prefers-color-scheme: dark)', color: '#0d1117' }],
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-look="github" data-theme="day" data-scroll-behavior="smooth" className={`${mona.variable} ${overpass.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: `${DRESS};${HIDE_BROKEN}` }} /></head>
      <body><Shell>{children}<Footer updatedAt={totals().updatedAt} /></Shell></body>
    </html>
  );
}
