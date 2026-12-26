import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Component, Suspense, lazy, useEffect, useState, type ReactNode } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { Nav } from './components/Nav';
import { Palette } from './components/Palette';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { scroller } from './lib/scroll';

gsap.registerPlugin(ScrollTrigger, useGSAP);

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
        <button className="button" onClick={() => location.reload()}>Reload</button>
      </main>
    );
  }
}

export function App() {
  const { pathname } = useLocation();
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ lerp: 0.12 });
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    scroller.current = lenis;
    return () => { gsap.ticker.remove(raf); lenis.destroy(); scroller.current = undefined; };
  }, []);

  useEffect(() => {
    scroller.current?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  }, [pathname]);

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
        <Suspense fallback={<div className="page loading" role="status">Loading</div>}>
          <motion.div id="content" tabIndex={-1} key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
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
      <AnimatePresence>{searching && <Palette onClose={() => setSearching(false)} />}</AnimatePresence>
    </MotionConfig>
  );
}
