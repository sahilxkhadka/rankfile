'use client';
import { useEffect, useRef, type ComponentProps } from 'react';
import { still } from '@/lib/media';
import type { Play } from '@/lib/scenes';

/** A section with scroll-driven motion. The section itself comes from the server; only the motion runs in the browser. */
export function Scene({ play, ...props }: ComponentProps<'section'> & { play: Play }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (still()) return;
    let undo: (() => void) | undefined;
    let gone = false;
    void import('@/lib/scenes').then((scenes) => { if (!gone) undo = scenes.play(play, root.current!); });
    return () => { gone = true; undo?.(); };
  }, [play]);
  return <section ref={root} {...props} />;
}
