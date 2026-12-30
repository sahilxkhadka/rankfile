'use client';
import { LazyMotion, MotionConfig } from 'motion/react';
import dynamic from 'next/dynamic';
import { useEffect, type ReactNode } from 'react';
import { Veil } from '@/components/Loader';
import { closeSearch, openSearch, searching } from '@/features/search/open';
import { useLeaving } from '@/lib/leaving';
import { smoothWheel } from '@/lib/smooth';
import { Nav } from './Nav';
import { useArrival, usePath } from './travel';

// None of these are needed to read a page, so they download after it.
const features = () => import('@/lib/motion-features').then((m) => m.default);
const Search = dynamic(() => import('@/features/search/Search').then((m) => m.Search), { ssr: false, loading: Veil });
const Toaster = dynamic(() => import('@/components/ui/sonner').then((m) => m.Toaster), { ssr: false });

/** What stays in place while pages change: the menu, the footer, search, messages and smooth scrolling. */
export function Shell({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  const path = usePath();
  const from = useArrival(path);
  useEffect(smoothWheel, []);
  return (
    <LazyMotion strict features={features}>
      <MotionConfig reducedMotion="user">
        <a className="skip" href="#content">Skip to content</a>
        <Nav />
        <div id="content" tabIndex={-1} key={path} data-from={from}>{children}</div>
        {footer}
        <Leaving />
        <SiteSearch />
        <Toaster />
      </MotionConfig>
    </LazyMotion>
  );
}

/** Pages are ready-made, so this only shows on a slow connection. */
const Leaving = () => useLeaving() && <Veil />;

function SiteSearch() {
  const open = searching.use();
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest?.('input, textarea, select');
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); if (searching.get().now) closeSearch(); else openSearch(); }
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, []);
  // Search downloads the first time it is opened, then stays so it can animate out.
  return open.ever && <Search open={open.now} start={open.text} onClose={closeSearch} />;
}
