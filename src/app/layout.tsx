import '@fontsource-variable/mona-sans/index.css';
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
const mona = localFont({
  src: '../../node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-wght-normal.woff2',
  weight: '200 900', variable: '--font-mona', display: 'swap', adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { template: '%s | Rankfile', default: 'Rankfile' },
  applicationName: 'Rankfile',
  alternates: { types: { 'application/rss+xml': `${process.env.BASE_PATH}/feed.xml` } },
  manifest: `${process.env.BASE_PATH}/manifest.webmanifest`,
  appleWebApp: { capable: true, title: 'Rankfile' },
};
export const viewport: Viewport = {
  width: 'device-width', initialScale: 1, viewportFit: 'cover', interactiveWidget: 'resizes-content',
  themeColor: [{ media: '(prefers-color-scheme: light)', color: '#ffffff' }, { media: '(prefers-color-scheme: dark)', color: '#0d1117' }],
};

/** The one frame around every page. It is made once, and only what is inside it changes on the way to another page. */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="day" data-scroll-behavior="smooth" className={mona.variable} suppressHydrationWarning>
      <head><link rel="preconnect" href="https://avatars.githubusercontent.com" /><script dangerouslySetInnerHTML={{ __html: `${DRESS};${HIDE_BROKEN}` }} /></head>
      <body><Shell footer={<Footer updatedAt={totals().updatedAt} />}>{children}</Shell></body>
    </html>
  );
}
