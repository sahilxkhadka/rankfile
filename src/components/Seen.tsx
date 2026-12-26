'use client';
import { useEffect, useRef, type ComponentProps } from 'react';

/** Marks itself the first time it scrolls into view, so the styles can play a one-off animation. */
export function Seen(props: ComponentProps<'div'>) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const watcher = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { el.dataset.seen = ''; watcher.disconnect(); } }, { threshold: 0.3 });
    watcher.observe(el);
    return () => watcher.disconnect();
  }, []);
  return <div ref={ref} {...props} />;
}
