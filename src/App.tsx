import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import { MotionConfig, motion } from 'motion/react';
import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react';
import { Route, Routes, useLocation, useNavigationType } from 'react-router';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Toaster } from '@/components/ui/sonner';
import { Nav } from './components/Nav';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { usePhone } from './lib/media';
import { useScrollMemory } from './lib/page';
import { scroller } from './lib/scroll';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const Search = lazy(() => import('./components/Search').then((m) => ({ default: m.Search })));
const Rankings = lazy(() => import('./pages/Rankings'));
const Countries = lazy(() => import('./pages/Countries'));
const CountryPage = lazy(() => import('./pages/CountryPage'));
const Developer = lazy(() => import('./pages/Developer'));
const Compare = lazy(() => import('./pages/Compare'));
const How = lazy(() => import('./pages/How'));

class Catch extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="page notice">
        <h1>This page didn't load</h1>
        <p>{this.state.error.message}. Check your connection and try again.</p>
        <Button onClick={() => location.reload()}>Reload</Button>
      </main>
    );
  }
}

/** The outline of a list page, for the moment before its data arrives. */
const Waiting = () => (
  <div className="page" role="status" aria-label="Loading">
    <Skeleton className="mb-8 h-14 w-64 max-w-full" />
    <Skeleton className="mb-8 h-12 w-full max-w-160" />
    {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="mb-3 h-16" />)}
  </div>
);

export function App() {
  const { pathname } = useLocation();
  const [searching, setSearching] = useState(false);
  // Search loads the first time it is opened, then stays so it can animate out.
  const searched = useRef(false);
  if (searching) searched.current = true;

  useEffect(() => {
    // A finger already scrolls smoothly, so touch screens keep their own scrolling.
    if (matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches) return;
    const lenis = new Lenis({ lerp: 0.12 });
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    scroller.current = lenis;
    return () => { gsap.ticker.remove(raf); lenis.destroy(); scroller.current = undefined; };
  }, []);

  useScrollMemory();
  // On a phone, going deeper slides in from the right and coming back slides in from the left.
  const phone = usePhone();
  const type = useNavigationType();
  const from = !phone || type === 'REPLACE' ? 0 : type === 'POP' ? -28 : pathname.split('/').length > 2 ? 28 : 0;

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest?.('input, textarea, select');
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); setSearching((s) => !s); }
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#content" onClick={(e) => { e.preventDefault(); document.getElementById('content')?.focus(); }}>Skip to content</a>
      <Nav onSearch={() => setSearching(true)} />
      <Catch key={pathname}>
        <Suspense fallback={<Waiting />}>
          <motion.div id="content" tabIndex={-1} key={pathname} initial={{ opacity: 0, x: from }} animate={{ opacity: 1, x: 0 }} transition={{ duration: phone ? 0.22 : 0.35, ease: [0.2, 0.8, 0.2, 1] }}>
            <Routes>
              <Route path="/" element={<Home onSearch={() => setSearching(true)} />} />
              <Route path="/rankings" element={<Rankings />} />
              <Route path="/countries" element={<Countries />} />
              <Route path="/country/:slug" element={<CountryPage />} />
              <Route path="/dev/:country/:login" element={<Developer />} />
              <Route path="/compare" element={<Compare />} />
              <Route path="/how" element={<How />} />
              <Route path="*" element={<main className="page notice"><h1>Page not found</h1><p>That address doesn't match a page. <a href="#/">Go to the home page</a> or <a href="#/rankings">see the rankings</a>.</p></main>} />
            </Routes>
            <Footer />
          </motion.div>
        </Suspense>
      </Catch>
      <Suspense>{(searching || searched.current) && <Search open={searching} onClose={() => setSearching(false)} />}</Suspense>
      <Toaster />
    </MotionConfig>
  );
}
