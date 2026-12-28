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

// The Latin letters load with the page. Other scripts come from the package above, only where a page uses them.
const overpass = localFont({
  src: '../../node_modules/@fontsource-variable/overpass/files/overpass-latin-wght-normal.woff2',
  weight: '100 900', variable: '--font-latin', display: 'swap', adjustFontFallback: false,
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
    <html lang="en" data-look="github" data-theme="day" data-scroll-behavior="smooth" className={overpass.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: `${DRESS};${HIDE_BROKEN}` }} /></head>
      <body><Shell>{children}<Footer updatedAt={totals().updatedAt} /></Shell></body>
    </html>
  );
}
