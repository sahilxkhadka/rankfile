'use client';
import { useEffect, useRef, type ComponentProps } from 'react';
import { still } from '@/lib/media';
import type { Play } from '@/lib/scenes';

/** A section, or a heading, with motion from scenes.ts. The markup comes from the server; only the motion runs in the browser. */
export function Scene({ play, as: Tag = 'section', ...props }: Omit<ComponentProps<'section'>, 'ref'> & { play: Play; as?: 'section' | 'h1' }) {
  const root = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (still()) return;
    let undo: (() => void) | undefined;
    let gone = false;
    void import('@/lib/scenes').then((scenes) => { if (!gone) undo = scenes.play(play, root.current!); });
    return () => { gone = true; undo?.(); };
  }, [play]);
  return <Tag ref={root} {...props} />;
}
